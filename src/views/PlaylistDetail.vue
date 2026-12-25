<template>
    <div class="detail-box">
        <!-- 歌单信息 -->
        <div class="info-head">
            <img class="cover" :src="playlist.cover" :alt="playlist.title" />
            <div class="info">
                <h2>{{ playlist.title }}</h2>
                <div class="creator">
                    <img class="avatar" :src="playlist.cover" alt="" />
                    <span class="author">{{ playlist.author }}</span>
                    <span class="time">{{ playlist.createTime }} 创建</span>
                </div>
                <button class="play-all" @click="handlePlayAll">
                    <i class="iconfont icon-bofang-copy"></i>
                    播放全部
                </button>
                <p class="line">
                    <span class="label">标签：</span>{{ playlist.tags }}
                </p>
                <p class="line desc">
                    <span class="label">简介：</span>{{ playlist.desc }}
                </p>
            </div>
        </div>

        <!-- 标签页 + 搜索 -->
        <div class="tabs-row">
            <div class="tabs">
                <span class="tab active">歌曲列表</span>
                <span class="tab">评论(2)</span>
            </div>
            <el-input
                v-model="searchKey"
                class="search"
                placeholder="搜索歌单音乐"
                :prefix-icon="Search"
                size="small"
            />
        </div>

        <!-- 表头 -->
        <div class="song-head">
            <span></span>
            <span></span>
            <span>音乐标题</span>
            <span>歌手</span>
            <span>专辑</span>
            <span class="right">时长</span>
        </div>

        <!-- 歌曲列表 -->
        <div class="song-list">
            <div
                v-for="(song, index) in filteredSongs"
                :key="song.id"
                class="song-item"
                @click="player.addAndPlay(song)"
            >
                <span class="index">{{ String(index + 1).padStart(2, '0') }}</span>
                <div class="song-cover">
                    <img :src="song.cover" :alt="song.name" />
                    <i class="iconfont icon-bofang-copy play-btn"></i>
                </div>
                <span class="name">{{ song.name }}</span>
                <span class="singer">{{ song.singer }}</span>
                <span class="album">{{ song.album }}</span>
                <span class="duration">{{ song.duration }}</span>
            </div>
            <!-- 歌单里没有歌曲时的空状态 -->
            <div v-if="!filteredSongs.length" class="empty">暂无歌曲</div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import http from '@/api/http'
import { ElMessage } from 'element-plus'
import { getPlaylist } from '@/data/playlists'
import { usePlayerStore } from '@/stores/player'

const route = useRoute()
const player = usePlayerStore()

// 歌单信息（默认取本地数据，接口成功后再覆盖）
const playlist = ref(getPlaylist(route.params.id))

const searchKey = ref('')

// 时间戳转 yyyy-MM-dd
function formatDate(timestamp) {
    const date = new Date(timestamp)
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
}

// 时长：毫秒转 mm:ss
function formatDuration(ms) {
    const total = Math.floor(ms / 1000)
    const min = String(Math.floor(total / 60)).padStart(2, '0')
    const sec = String(total % 60).padStart(2, '0')
    return `${min}:${sec}`
}

// 请求歌单详情与歌曲列表，失败时保留本地数据
async function getPlaylistDetail() {
    const id = route.params.id
    try {
        const [detailRes, trackRes] = await Promise.all([
            http.get('/playlist/detail', { params: { id } }),
            http.get('/playlist/track/all', {
                params: { id, limit: 1000, offset: 0 },
            }),
        ])
        const detail = detailRes.data && detailRes.data.playlist
        if (!detail) return
        // 优先用 track/all 的歌曲，接口返回为空时退回歌单详情里自带的 tracks
        let tracks = (trackRes.data && trackRes.data.songs) || []
        if (!tracks.length) {
            tracks = detail.tracks || []
        }
        playlist.value = {
            title: detail.name,
            cover: detail.coverImgUrl,
            author: (detail.creator && detail.creator.nickname) || '未知用户',
            createTime: detail.createTime ? formatDate(detail.createTime) : '',
            tags: (detail.tags || []).join('/') || '暂无标签',
            desc: detail.description || '暂无简介',
            songs: tracks.map((song, index) => ({
                // 用真实歌曲 id 作为播放标识，接口缺少 id 时用序号兜底
                id: song.id || index + 1,
                name: song.name,
                singer: (song.ar || []).map((artist) => artist.name).join('/'),
                album: (song.al && song.al.name) || '',
                duration: formatDuration(song.dt),
                durationMs: song.dt || 0,
                cover: (song.al && song.al.picUrl) || detail.coverImgUrl,
            })),
        }
    } catch (error) {
        console.error(error)
    }
}

onMounted(getPlaylistDetail)

// 详情页复用同一组件，路由 id 变化时需要重新请求
watch(
    () => route.params.id,
    (id) => {
        if (id) {
            searchKey.value = ''
            getPlaylistDetail()
        }
    },
)

// 简单的搜索过滤
const filteredSongs = computed(() =>
    playlist.value.songs.filter(
        (song) =>
            song.name.toLowerCase().includes(searchKey.value.toLowerCase()) ||
            song.singer.toLowerCase().includes(searchKey.value.toLowerCase()),
    ),
)

// 播放全部：用当前歌单的歌曲替换播放列表并开始播放
function handlePlayAll() {
    if (!playlist.value.songs.length) {
        ElMessage.warning('该歌单暂无歌曲')
        return
    }
    player.playAll(playlist.value.songs)
}
</script>

<style scoped>
.detail-box {
    padding-bottom: 20px;
}

/* 歌单信息 */
.info-head {
    display: flex;
    gap: 24px;
}
.cover {
    width: 160px;
    height: 160px;
    flex-shrink: 0;
    border-radius: 6px;
    object-fit: cover;
}
.info {
    min-width: 0;
    padding-top: 4px;
}
.info h2 {
    font-size: 18px;
    font-weight: 600;
    color: #333;
    margin-bottom: 12px;
}
.creator {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
}
.avatar {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    object-fit: cover;
}
.author {
    font-size: 12px;
    color: #333;
}
.time {
    font-size: 12px;
    color: #999;
}
.play-all {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 16px;
    margin-bottom: 14px;
    border: none;
    border-radius: 4px;
    background-color: var(--theme-color);
    color: #fff;
    font-size: 13px;
    cursor: pointer;
    transition: background-color 0.2s;
}
.play-all:hover {
    filter: brightness(0.92);
}
.play-all .iconfont {
    font-size: 12px;
}
.line {
    font-size: 12px;
    line-height: 20px;
    color: #666;
    margin-bottom: 6px;
}
.label {
    color: #666;
}
.desc {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

/* 标签页与搜索 */
.tabs-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 26px 0 10px;
    border-bottom: 1px solid #eee;
}
.tabs {
    display: flex;
    gap: 24px;
}
.tab {
    padding-bottom: 8px;
    font-size: 14px;
    color: #666;
    cursor: pointer;
    border-bottom: 2px solid transparent;
}
.tab.active {
    color: #333;
    font-weight: 600;
    border-bottom-color: var(--theme-color);
}
.search {
    width: 180px;
}
.search :deep(.el-input__wrapper) {
    box-shadow: none;
    background-color: transparent;
    border: 1px solid #e0e0e0;
    border-radius: 14px;
}

/* 表头 */
.song-head {
    display: grid;
    grid-template-columns: 40px 52px minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1.1fr) 60px;
    align-items: center;
    gap: 20px;
    padding: 10px 10px;
    font-size: 12px;
    color: #999;
    border-bottom: 1px solid #eee;
}
.song-head .right {
    text-align: right;
}

/* 歌曲行 */
.song-item {
    display: grid;
    grid-template-columns: 40px 52px minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1.1fr) 60px;
    align-items: center;
    gap: 20px;
    padding: 8px 10px;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 0.2s;
}
.song-item:hover {
    background-color: #f7f7f7;
}
.index {
    font-size: 13px;
    color: #999;
    text-align: center;
}
.song-cover {
    position: relative;
    width: 52px;
    height: 52px;
    border-radius: 4px;
    overflow: hidden;
}
.song-cover img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.play-btn {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    color: rgba(255, 255, 255, 0.9);
    background-color: rgba(0, 0, 0, 0.3);
    opacity: 0;
    transition: opacity 0.2s;
}
.song-item:hover .play-btn {
    opacity: 1;
}
.name,
.singer,
.album {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.name {
    font-size: 13px;
    color: #333;
    transition: color 0.2s;
}
.song-item:hover .name {
    color: var(--theme-color);
}
.singer,
.album {
    font-size: 12px;
    color: #666;
}
.duration {
    font-size: 12px;
    color: #999;
    text-align: right;
}
/* 空状态 */
.empty {
    padding: 60px 0;
    text-align: center;
    font-size: 13px;
    color: #999;
}
</style>
