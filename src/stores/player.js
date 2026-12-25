import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import http from '@/api/http'
import { ElMessage } from 'element-plus'
import coverImg from '@/assets/image/OIP-C.webp'

// 播放器状态在浏览器缓存中的键名
const PLAYER_CACHE_KEY = 'wyy_player'

export const usePlayerStore = defineStore('player', () => {
    // 默认歌曲（页面初次打开时播放条展示的歌曲）
    const defaultSong = {
        id: 3462903358,
        name: '成全',
        singer: '江辰',
        cover: coverImg,
        durationMs: 220753,
    }

    // 播放列表：点击歌曲时往这里添加
    const playlist = ref([{ ...defaultSong }])
    // 当前歌曲在播放列表中的下标
    const currentIndex = ref(0)
    // 是否正在播放
    const playing = ref(false)
    // 当前播放时间（秒）
    const currentTime = ref(0)
    // 当前歌曲总时长（秒）
    const duration = ref(defaultSong.durationMs / 1000)
    // 音量（0-100）
    const volume = ref(70)

    // 当前播放的歌曲
    const currentSong = computed(() =>
        currentIndex.value >= 0 ? playlist.value[currentIndex.value] : null,
    )

    // 音频播放器实例（不放进响应式，避免被 Vue 代理）
    let audio = null
    // 播放请求序号：只保留最后一次切换歌曲的请求结果
    let playRequestId = 0
    // 上一次写入缓存的播放进度（秒），用于限制写入频率
    let lastSavedTime = 0

    // 把播放器状态写入浏览器缓存（刷新后恢复播放列表、当前歌曲、进度和音量）
    function saveState() {
        try {
            localStorage.setItem(
                PLAYER_CACHE_KEY,
                JSON.stringify({
                    playlist: playlist.value,
                    currentIndex: currentIndex.value,
                    currentTime: currentTime.value,
                    volume: volume.value,
                }),
            )
        } catch (error) {
            console.error(error)
        }
    }

    // 从浏览器缓存恢复播放器状态
    function loadPlayerFromCache() {
        try {
            const cache = localStorage.getItem(PLAYER_CACHE_KEY)
            if (!cache) return
            const data = JSON.parse(cache)
            if (Array.isArray(data.playlist)) {
                playlist.value = data.playlist
                const index = typeof data.currentIndex === 'number' ? data.currentIndex : 0
                currentIndex.value = playlist.value.length
                    ? Math.min(Math.max(index, 0), playlist.value.length - 1)
                    : -1
                currentTime.value = typeof data.currentTime === 'number' ? data.currentTime : 0
                const song = currentSong.value
                duration.value = song ? (song.durationMs || 0) / 1000 : 0
            }
            if (typeof data.volume === 'number') {
                volume.value = data.volume
            }
        } catch (error) {
            console.error(error)
            localStorage.removeItem(PLAYER_CACHE_KEY)
        }
    }

    // 初始化时从缓存恢复上次的播放列表和歌曲
    loadPlayerFromCache()

    // 创建音频播放器实例并绑定事件
    function initAudio() {
        if (audio) return audio
        audio = new Audio()
        audio.preload = 'auto'
        audio.volume = volume.value / 100
        // 播放进度更新
        audio.addEventListener('timeupdate', () => {
            currentTime.value = audio.currentTime
            // 每秒保存一次播放进度，刷新后可恢复
            if (Math.abs(audio.currentTime - lastSavedTime) >= 1) {
                lastSavedTime = audio.currentTime
                saveState()
            }
        })
        // 音频元数据加载完成，用真实时长更新进度条
        audio.addEventListener('loadedmetadata', () => {
            if (Number.isFinite(audio.duration)) {
                duration.value = audio.duration
            }
        })
        // 播放 / 暂停状态同步
        audio.addEventListener('play', () => {
            playing.value = true
        })
        audio.addEventListener('pause', () => {
            playing.value = false
            saveState()
        })
        // 当前歌曲播放结束后自动播放下一首
        audio.addEventListener('ended', () => {
            next()
        })
        audio.addEventListener('error', () => {
            playing.value = false
        })
        return audio
    }

    // 通过歌曲 id 请求播放地址
    async function getSongUrl(id) {
        const res = await http.get('/song/url', { params: { id } })
        const data = res.data && res.data.data && res.data.data[0]
        // 线上站点是 HTTPS，音频地址统一升级为 HTTPS，避免被浏览器拦截混合内容
        return ((data && data.url) || '').replace(/^http:\/\//, 'https://')
    }

    // 请求歌曲详情，补全封面和时长（搜索结果里没有封面时使用）
    async function fillSongDetail(song) {
        if (song.cover && song.durationMs) return
        try {
            const res = await http.get('/song/detail', { params: { ids: song.id } })
            const detail = res.data && res.data.songs && res.data.songs[0]
            if (!detail) return
            if (!song.cover) {
                song.cover = (detail.al && detail.al.picUrl) || ''
            }
            if (!song.durationMs && detail.dt) {
                song.durationMs = detail.dt
            }
        } catch (error) {
            console.error(error)
        }
    }

    // 播放播放列表中指定下标的歌曲（startTime 用于刷新后从上次进度继续播放）
    async function playAt(index, startTime = 0) {
        const song = playlist.value[index]
        if (!song) return
        const player = initAudio()
        const requestId = ++playRequestId
        currentIndex.value = index
        currentTime.value = startTime
        duration.value = (song.durationMs || 0) / 1000
        playing.value = false
        saveState()
        try {
            // 并行请求播放地址与歌曲详情
            const [url] = await Promise.all([getSongUrl(song.id), fillSongDetail(song)])
            // 期间又切换了歌曲，丢弃本次结果
            if (requestId !== playRequestId) return
            if (!url) {
                ElMessage.warning('该歌曲暂无播放地址')
                return
            }
            player.src = url
            // 刷新后继续播放：定位到上次保存的播放进度
            if (startTime > 0) {
                const applyStartTime = () => {
                    player.currentTime = startTime
                }
                if (player.readyState >= 1) {
                    applyStartTime()
                } else {
                    player.addEventListener('loadedmetadata', applyStartTime, { once: true })
                }
            }
            await player.play()
        } catch (error) {
            console.error(error)
            if (requestId === playRequestId) {
                playing.value = false
                ElMessage.error('歌曲播放失败')
            }
        }
    }

    // 点击歌曲：添加到播放列表并开始播放
    function addAndPlay(song) {
        if (!song || !song.id) return
        const existIndex = playlist.value.findIndex((item) => item.id === song.id)
        if (existIndex > -1) {
            // 点击的就是当前歌曲：暂停状态下继续播放，正在播放则保持不变
            if (existIndex === currentIndex.value) {
                if (!playing.value) togglePlay()
                return
            }
            playAt(existIndex)
            return
        }
        // 新歌曲：加入播放列表后播放
        playlist.value.push({
            id: song.id,
            name: song.name || '未知歌曲',
            singer: song.singer || '未知歌手',
            cover: song.cover || '',
            durationMs: song.durationMs || 0,
        })
        playAt(playlist.value.length - 1)
    }

    // 播放全部：用歌单的歌曲替换播放列表，并从第一首开始播放
    function playAll(songs) {
        if (!songs || !songs.length) return
        playlist.value = songs.map((song) => ({
            id: song.id,
            name: song.name || '未知歌曲',
            singer: song.singer || '未知歌手',
            cover: song.cover || '',
            durationMs: song.durationMs || 0,
        }))
        currentIndex.value = 0
        playAt(0)
    }

    // 播放 / 暂停
    async function togglePlay() {
        if (!currentSong.value) {
            // 没有当前歌曲时从列表第一首开始播放
            if (playlist.value.length) playAt(0)
            return
        }
        const player = initAudio()
        // 还没有播放地址时重新加载当前歌曲，并从上次进度继续播放
        if (!player.src) {
            playAt(currentIndex.value, currentTime.value)
            return
        }
        if (player.paused) {
            try {
                await player.play()
            } catch (error) {
                console.error(error)
            }
        } else {
            player.pause()
        }
    }

    // 下一首（列表末尾回到第一首）
    function next() {
        if (!playlist.value.length) return
        const nextIndex = (currentIndex.value + 1) % playlist.value.length
        playAt(nextIndex)
    }

    // 上一首（列表开头回到最后一首）
    function prev() {
        if (!playlist.value.length) return
        const prevIndex = (currentIndex.value - 1 + playlist.value.length) % playlist.value.length
        playAt(prevIndex)
    }

    // 停止音频播放并重置播放进度
    function stopAudio() {
        // 让进行中的播放请求失效
        playRequestId += 1
        if (audio) {
            audio.pause()
            audio.removeAttribute('src')
            audio.load()
        }
        playing.value = false
        currentTime.value = 0
        duration.value = 0
    }

    // 删除播放列表中指定下标的歌曲
    function removeAt(index) {
        if (index < 0 || index >= playlist.value.length) return
        const removingCurrent = index === currentIndex.value
        playlist.value.splice(index, 1)
        if (!playlist.value.length) {
            // 列表被删空：停止播放并重置当前歌曲
            stopAudio()
            currentIndex.value = -1
            saveState()
            return
        }
        if (removingCurrent) {
            // 删除的是正在播放的歌曲：接着播放原位置上的下一首（末尾则播放最后一首）
            playAt(Math.min(index, playlist.value.length - 1))
        } else if (index < currentIndex.value) {
            // 删除的是当前歌曲前面的歌曲：当前下标前移一位
            currentIndex.value -= 1
        }
        saveState()
    }

    // 上移歌曲（与上一首交换位置）
    function moveUp(index) {
        if (index <= 0) return
        swapSong(index, index - 1)
    }

    // 下移歌曲（与下一首交换位置）
    function moveDown(index) {
        if (index >= playlist.value.length - 1) return
        swapSong(index, index + 1)
    }

    // 交换播放列表中两首歌曲的位置，同时保持当前播放歌曲不变
    function swapSong(from, to) {
        const list = playlist.value
        ;[list[from], list[to]] = [list[to], list[from]]
        if (currentIndex.value === from) {
            currentIndex.value = to
        } else if (currentIndex.value === to) {
            currentIndex.value = from
        }
        saveState()
    }

    // 清空播放列表并停止播放
    function clearPlaylist() {
        stopAudio()
        playlist.value = []
        currentIndex.value = -1
        saveState()
    }

    // 设置音量
    function setVolume(value) {
        volume.value = value
        if (audio) audio.volume = value / 100
        saveState()
    }

    // 跳转到指定播放时间（秒）
    function seek(seconds) {
        if (!audio || !duration.value) return
        audio.currentTime = Math.min(Math.max(seconds, 0), duration.value)
        currentTime.value = audio.currentTime
        saveState()
    }

    return {
        playlist,
        currentIndex,
        currentSong,
        playing,
        currentTime,
        duration,
        volume,
        playAt,
        addAndPlay,
        playAll,
        togglePlay,
        next,
        prev,
        removeAt,
        moveUp,
        moveDown,
        clearPlaylist,
        setVolume,
        seek,
    }
})
