<template>
    <div class="search-box">
        <!-- 搜索结果头部 -->
        <div class="search-head">
            <h2>{{ keywords }}</h2>
            <span v-if="!loading" class="count">找到{{ total }}个结果</span>
        </div>

        <!-- 标签页 -->
        <div class="tabs">
            <span
                v-for="item in tabs"
                :key="item.key"
                class="tab"
                :class="{ active: activeTab === item.key }"
                @click="handleTabChange(item.key)"
            >
                {{ item.label }}
            </span>
        </div>

        <!-- 结果区域 -->
        <div v-loading="loading" class="result-box">
            <!-- 歌曲列表 -->
            <template v-if="activeTab === 'songs'">
                <div class="song-head">
                    <span></span>
                    <span>音乐标题</span>
                    <span>歌手</span>
                    <span>专辑</span>
                    <span class="right">时长</span>
                </div>
                <div class="song-list">
                    <div
                        v-for="(song, index) in songs"
                        :key="song.id"
                        class="song-item"
                        @click="player.addAndPlay(song)"
                    >
                        <span class="index">
                            <i
                                v-if="isCurrent(song)"
                                class="iconfont icon-yinliang playing-icon"
                            ></i>
                            <template v-else>
                                {{ String((currentPage - 1) * limit + index + 1).padStart(2, '0') }}
                            </template>
                        </span>
                        <div class="title-cell">
                            <div class="title-line">
                                <span class="name" :class="{ playing: isCurrent(song) }">
                                    {{ song.name }}
                                </span>
                                <!-- 有 MV 的歌曲显示 MV 标记 -->
                                <span v-if="song.hasMv" class="mv-badge">MV</span>
                            </div>
                            <!-- 歌曲别名（如影视主题曲说明） -->
                            <p v-if="song.subtitle" class="subtitle">{{ song.subtitle }}</p>
                        </div>
                        <span class="singer">{{ song.singer }}</span>
                        <span class="album">{{ song.album }}</span>
                        <span class="duration">{{ song.duration }}</span>
                    </div>
                </div>
            </template>

            <!-- 歌单列表 -->
            <div v-else-if="activeTab === 'playlists'" class="playlist-list">
                <div
                    v-for="item in playlists"
                    :key="item.id"
                    class="playlist-item"
                    @click="router.push(`/playlist/${item.id}`)"
                >
                    <img :src="item.cover" :alt="item.name" />
                    <p>{{ item.name }}</p>
                </div>
            </div>

            <!-- MV 列表 -->
            <div v-else class="mv-list">
                <div v-for="item in mvs" :key="item.id" class="mv-item">
                    <div class="mv-cover">
                        <img :src="item.cover" :alt="item.name" />
                        <i class="iconfont icon-bofang-copy mv-play"></i>
                    </div>
                    <p class="mv-name">{{ item.name }}</p>
                    <p class="mv-artist">{{ item.artist }}</p>
                </div>
            </div>

            <!-- 空状态 -->
            <div v-if="!loading && !listLength" class="empty">暂无搜索结果</div>
        </div>

        <!-- 分页 -->
        <div v-if="total > limit" class="pager">
            <el-pagination
                :current-page="currentPage"
                :page-size="limit"
                :total="total"
                :pager-count="7"
                layout="prev, pager, next"
                @current-change="handlePageChange"
            />
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import http from '@/api/http'
import { usePlayerStore } from '@/stores/player'

const route = useRoute()
const router = useRouter()
const player = usePlayerStore()

// 标签配置：key 用于模板判断，type 对应后端搜索类型
const tabs = [
    { key: 'songs', label: '歌曲', type: 1 },
    { key: 'playlists', label: '歌单', type: 1000 },
    { key: 'mvs', label: 'MV', type: 1004 },
]
const activeTab = ref('songs')

// 搜索关键字（来自地址栏 keywords）
const keywords = computed(() => String(route.query.keywords || ''))

// 每页条数（来自地址栏 limit，默认 30）
const limit = computed(() => Number(route.query.limit) || 30)

// 当前页码：根据地址栏 offset 还原
const currentPage = ref(
    Math.floor((Number(route.query.offset) || 0) / (Number(route.query.limit) || 30)) + 1,
)

// 总条数（按当前标签）
const total = ref(0)
const loading = ref(false)

// 各标签的数据
const songs = ref([])
const playlists = ref([])
const mvs = ref([])

// 判断歌曲是否为当前正在播放的歌曲
function isCurrent(song) {
    return Boolean(player.currentSong && player.currentSong.id === song.id)
}

// 当前标签下的列表长度，用于空状态判断
const listLength = computed(() => {
    if (activeTab.value === 'songs') return songs.value.length
    if (activeTab.value === 'playlists') return playlists.value.length
    return mvs.value.length
})

// 时长：毫秒转 mm:ss
function formatDuration(ms) {
    const totalSeconds = Math.floor((ms || 0) / 1000)
    const min = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
    const sec = String(totalSeconds % 60).padStart(2, '0')
    return `${min}:${sec}`
}

// 请求序号：只保留最后一次请求的结果，避免快速切换时旧数据覆盖新数据
let requestId = 0

// 按当前关键词、标签、页码请求搜索结果
async function fetchResult() {
    if (!keywords.value) {
        songs.value = []
        playlists.value = []
        mvs.value = []
        total.value = 0
        return
    }
    const tab = tabs.find((item) => item.key === activeTab.value)
    const id = ++requestId
    loading.value = true
    try {
        const res = await http.get('/search', {
            params: {
                keywords: keywords.value,
                limit: limit.value,
                offset: (currentPage.value - 1) * limit.value,
                type: tab.type,
            },
        })
        // 已有更新的请求发出时丢弃本次结果
        if (id !== requestId) return
        const result = (res.data && res.data.result) || {}
        if (activeTab.value === 'songs') {
            songs.value = (result.songs || []).map((song) => ({
                id: song.id,
                name: song.name,
                subtitle: (song.alias && song.alias[0]) || '',
                singer: (song.artists || []).map((artist) => artist.name).join('/'),
                album: (song.album && song.album.name) || '',
                duration: formatDuration(song.duration),
                durationMs: song.duration || 0,
                hasMv: Boolean(song.mvid),
            }))
            total.value = result.songCount || 0
        } else if (activeTab.value === 'playlists') {
            playlists.value = (result.playlists || []).map((item) => ({
                id: item.id,
                name: item.name,
                cover: item.coverImgUrl,
            }))
            total.value = result.playlistCount || 0
        } else {
            mvs.value = (result.mvs || []).map((item) => ({
                id: item.id,
                name: item.name,
                cover: item.cover,
                artist:
                    item.artistName ||
                    (item.artists || []).map((artist) => artist.name).join('/'),
            }))
            total.value = result.mvCount || 0
        }
    } catch (error) {
        console.error(error)
    } finally {
        if (id === requestId) loading.value = false
    }
}

// 切换标签：回到第一页并重新请求
function handleTabChange(key) {
    if (activeTab.value === key) return
    activeTab.value = key
    currentPage.value = 1
    // 同步地址栏 offset，方便刷新后停留在当前页
    router.replace({ query: { ...route.query, limit: limit.value, offset: 0 } })
    fetchResult()
}

// 切换页码：同步地址栏 offset 后重新请求
function handlePageChange(page) {
    currentPage.value = page
    router.replace({ query: { ...route.query, limit: limit.value, offset: (page - 1) * limit.value } })
    fetchResult()
}

// 重新搜索（关键词变化）：回到歌曲标签第一页
watch(keywords, () => {
    activeTab.value = 'songs'
    currentPage.value = 1
    fetchResult()
})

// 地址栏 offset 变化（浏览器前进后退等）：同步页码并请求
watch(
    () => route.query.offset,
    (offset) => {
        const page = Math.floor((Number(offset) || 0) / limit.value) + 1
        if (page !== currentPage.value) {
            currentPage.value = page
            fetchResult()
        }
    },
)

onMounted(fetchResult)
</script>

<style scoped>
.search-box {
    padding-bottom: 20px;
}

/* 搜索结果头部 */
.search-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 16px;
}
.search-head h2 {
    font-size: 22px;
    font-weight: 600;
    color: #333;
}
.search-head .count {
    font-size: 12px;
    color: #999;
}

/* 标签页 */
.tabs {
    display: flex;
    gap: 28px;
    border-bottom: 1px solid #eee;
    margin-bottom: 14px;
}
.tab {
    padding: 8px 0 10px;
    margin-bottom: -1px;
    font-size: 14px;
    color: #666;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: color 0.2s;
}
.tab:hover {
    color: #333;
}
.tab.active {
    color: #333;
    font-weight: 600;
    border-bottom-color: var(--theme-color);
}

/* 结果区域 */
.result-box {
    min-height: 200px;
}

/* 歌曲列表 */
.song-head,
.song-item {
    display: grid;
    grid-template-columns: 48px minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1.2fr) 60px;
    align-items: center;
    gap: 16px;
}
.song-head {
    padding: 8px 10px;
    font-size: 12px;
    color: #999;
}
.song-head .right {
    text-align: right;
}
.song-item {
    padding: 8px 10px;
    border-radius: 2px;
    cursor: pointer;
}
.song-item:nth-child(even) {
    background-color: #f7f7f7;
}
.song-item:hover {
    background-color: #ececec;
}
.index {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    color: #999;
}
.playing-icon {
    font-size: 16px;
    color: var(--theme-color);
}
.title-cell {
    min-width: 0;
}
.title-line {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
}
.name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
    color: #333;
    transition: color 0.2s;
}
.song-item:hover .name,
.name.playing {
    color: var(--theme-color);
}
.mv-badge {
    flex-shrink: 0;
    padding: 0 3px;
    border: 1px solid #e8574a;
    border-radius: 2px;
    font-size: 10px;
    line-height: 13px;
    color: #e8574a;
}
.subtitle {
    margin-top: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
    color: #999;
}
.singer {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
    color: #0c73c2;
    cursor: pointer;
}
.singer:hover {
    text-decoration: underline;
}
.album {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
    color: #666;
}
.duration {
    font-size: 12px;
    color: #999;
    text-align: right;
}

/* 歌单网格 */
.playlist-list {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 24px 20px;
}
.playlist-item {
    cursor: pointer;
}
.playlist-item img {
    display: block;
    width: 100%;
    aspect-ratio: 1 / 1;
    object-fit: cover;
    border-radius: 6px;
    background-color: #f2f2f2;
    transition: opacity 0.2s;
}
.playlist-item:hover img {
    opacity: 0.85;
}
.playlist-item p {
    margin-top: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
    line-height: 18px;
    color: #666;
}

/* MV 网格 */
.mv-list {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 24px 20px;
}
.mv-item {
    cursor: pointer;
}
.mv-cover {
    position: relative;
    aspect-ratio: 16 / 10;
    border-radius: 6px;
    overflow: hidden;
    background-color: #f2f2f2;
}
.mv-cover img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: opacity 0.2s;
}
.mv-item:hover .mv-cover img {
    opacity: 0.85;
}
.mv-play {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    color: rgba(255, 255, 255, 0.9);
    background-color: rgba(0, 0, 0, 0.2);
    opacity: 0;
    transition: opacity 0.2s;
}
.mv-item:hover .mv-play {
    opacity: 1;
}
.mv-name {
    margin-top: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
    color: #333;
    transition: color 0.2s;
}
.mv-item:hover .mv-name {
    color: var(--theme-color);
}
.mv-artist {
    margin-top: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
    color: #999;
}

/* 空状态 */
.empty {
    padding: 60px 0;
    text-align: center;
    font-size: 13px;
    color: #999;
}

/* 分页 */
.pager {
    display: flex;
    justify-content: flex-end;
    margin: 26px 0 10px;
}
.pager :deep(.el-pagination) {
    --el-pagination-button-color: #999;
    --el-pagination-hover-color: var(--theme-color);
    font-weight: normal;
}
.pager :deep(.el-pager li) {
    background: transparent;
    font-size: 13px;
    color: #666;
}
.pager :deep(.el-pager li.is-active) {
    color: var(--theme-color);
    font-weight: 600;
}
.pager :deep(.btn-prev),
.pager :deep(.btn-next) {
    background: transparent;
}
</style>
