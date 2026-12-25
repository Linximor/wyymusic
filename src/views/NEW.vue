<template>
    <div class="new-box">
        <!-- 地区分类 -->
        <div class="tabs">
            <span
                v-for="item in categories"
                :key="item.label"
                class="tab"
                :class="{ active: activeCategory === item.label }"
                @click="activeCategory = item.label"
            >
                {{ item.label }}
            </span>
        </div>

        <!-- 歌曲列表 -->
        <div class="song-list">
            <div
                v-for="(song, index) in songs"
                :key="song.id"
                class="song-item"
                @click="player.addAndPlay(song)"
            >
                <span class="index">{{ String(index + 1).padStart(2, '0') }}</span>
                <div class="cover">
                    <img :src="song.cover" :alt="song.name" />
                    <i class="iconfont icon-bofang-copy play-btn"></i>
                </div>
                <span class="name">{{ song.name }}</span>
                <span class="singer">{{ song.singer }}</span>
                <span class="album">{{ song.album }}</span>
                <span class="duration">{{ song.duration }}</span>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import http from '@/api/http'
import { usePlayerStore } from '@/stores/player'

const player = usePlayerStore()

// 地区分类：value 对应网易云新歌榜的地区类型
const categories = [
    { label: '全部', type: 0 },
    { label: '华语', type: 7 },
    { label: '欧美', type: 96 },
    { label: '日本', type: 8 },
    { label: '韩国', type: 16 },
]
const activeCategory = ref('全部')

// 新歌数据（来自新歌榜接口）
const songs = ref([])

// 时长：毫秒转 mm:ss
function formatDuration(ms) {
    const total = Math.floor(ms / 1000)
    const min = String(Math.floor(total / 60)).padStart(2, '0')
    const sec = String(total % 60).padStart(2, '0')
    return `${min}:${sec}`
}

// 获取新歌榜数据
async function getNewSongs() {
    const current = categories.find((item) => item.label === activeCategory.value)
    try {
        const res = await http.get('/top/song', {
            params: { type: current ? current.type : 0 },
        })
        const list = (res.data && res.data.data) || []
        songs.value = list.slice(0, 50).map((song, index) => ({
            id: song.id || index,
            name: song.name,
            singer: (song.artists || song.ar || []).map((artist) => artist.name).join('/'),
            album: (song.album && song.album.name) || (song.al && song.al.name) || '',
            duration: formatDuration(song.duration || song.dt || 0),
            durationMs: song.duration || song.dt || 0,
            cover:
                (song.album && song.album.picUrl) ||
                (song.al && song.al.picUrl) ||
                '',
        }))
    } catch (error) {
        console.error(error)
    }
}

// 切换地区分类时重新请求
watch(activeCategory, getNewSongs)

onMounted(getNewSongs)
</script>

<style scoped>
.new-box {
    padding-bottom: 20px;
}

/* 地区分类 */
.tabs {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 26px;
    margin-bottom: 8px;
}
.tab {
    font-size: 13px;
    color: #666;
    cursor: pointer;
    transition: color 0.2s;
}
.tab:hover {
    color: #333;
}
.tab.active {
    color: var(--theme-color);
    font-weight: 600;
}

/* 歌曲列表 */
.song-item {
    display: grid;
    grid-template-columns: 36px 48px minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr) 56px;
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
.cover {
    position: relative;
    width: 48px;
    height: 48px;
    border-radius: 4px;
    overflow: hidden;
}
.cover img {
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
</style>
