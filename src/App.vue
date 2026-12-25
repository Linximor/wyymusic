<script setup>
//引入axios网络请求库，用于发送HTTP请求(用于与后端接口交互）
//7903549229
import http from './api/http'
import { ref, watch, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Search, ArrowUp, ArrowDown, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import IconDiscover from './components/icons/IconDiscover.vue'
import coverImg from '@/assets/image/OIP-C.webp'
import { usePlayerStore } from '@/stores/player'

// 搜索关键词
const keyword = ref('')

// 搜索弹窗是否显示
const searchPanelVisible = ref(false)

// 搜索区域容器，用于判断点击是否在搜索框/弹窗外部
const searchWrapRef = ref(null)

// 热门搜索词（来自热搜接口）
const hotSearches = ref([])

// 搜索历史在浏览器缓存中的键名
const SEARCH_HISTORY_KEY = 'wyy_search_history'

// 搜索历史（从浏览器缓存恢复）
const searchHistory = ref([])

// 读取浏览器缓存中的搜索历史
function loadSearchHistory() {
    try {
        const cache = localStorage.getItem(SEARCH_HISTORY_KEY)
        searchHistory.value = cache ? JSON.parse(cache) : []
    } catch (error) {
        console.error(error)
        localStorage.removeItem(SEARCH_HISTORY_KEY)
    }
}

// 把搜索历史写入浏览器缓存
function saveSearchHistory() {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(searchHistory.value))
}

// 获取热门搜索词
async function getHotSearches() {
    try {
        const res = await http.get('/search/hot')
        const hots = (res.data && res.data.result && res.data.result.hots) || []
        hotSearches.value = hots.map((item) => item.first).filter(Boolean)
    } catch (error) {
        console.error(error)
    }
}

// 点击搜索框：打开搜索弹窗
function openSearchPanel() {
    searchPanelVisible.value = true
}

// 执行搜索：把关键词记入历史、关闭弹窗并跳转到搜索结果页
function handleSearch(word) {
    const key = String(word || '').trim()
    if (!key) return
    keyword.value = key
    // 去重后把最新搜索词放到最前面，最多保留 10 条
    searchHistory.value = [key, ...searchHistory.value.filter((item) => item !== key)].slice(0, 10)
    saveSearchHistory()
    searchPanelVisible.value = false
    // 跳转到搜索结果页：limit 为每页条数，offset 为偏移量，keywords 为搜索关键字
    router.push({
        path: '/search',
        query: { limit: 30, offset: 0, keywords: key },
    })
}

// 清空搜索历史（同时清除浏览器缓存）
function clearSearchHistory() {
    searchHistory.value = []
    localStorage.removeItem(SEARCH_HISTORY_KEY)
}

// 播放列表弹窗是否显示
const playlistVisible = ref(false)

// 播放列表弹窗中当前选中的歌曲下标（用于键盘上下键移动、Delete 删除）
const playlistSelectedIndex = ref(0)

// 播放列表按钮与弹窗容器，用于判断点击是否在外部
const playlistBtnRef = ref(null)
const playlistPanelRef = ref(null)

// 点击页面其他位置时关闭搜索弹窗 / 播放列表弹窗
function handleDocumentClick(event) {
    if (searchWrapRef.value && !searchWrapRef.value.contains(event.target)) {
        searchPanelVisible.value = false
    }
    const inPlaylistBtn = playlistBtnRef.value && playlistBtnRef.value.contains(event.target)
    const inPlaylistPanel =
        playlistPanelRef.value && playlistPanelRef.value.contains(event.target)
    if (!inPlaylistBtn && !inPlaylistPanel) {
        playlistVisible.value = false
    }
}

onMounted(() => {
    loadSearchHistory()
    getHotSearches()
    document.addEventListener('click', handleDocumentClick)
    document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
    document.removeEventListener('click', handleDocumentClick)
    document.removeEventListener('keydown', handleKeydown)
})

// 登录弹窗
const loginVisible = ref(false)
const uid = ref('')

// 当前登录用户（null 表示未登录）
const userInfo = ref(null)

// 登录后展示的“创建的歌单”
const userPlaylists = ref([])

// 登录请求是否进行中（控制 loading 状态、防止重复点击）
const loginLoading = ref(false)

// 登录信息在浏览器缓存中的键名
const USER_CACHE_KEY = 'wyy_user'

// 从浏览器缓存读取登录状态（刷新后仍保持登录）
function loadUserFromCache() {
    const cache = localStorage.getItem(USER_CACHE_KEY)
    if (!cache) return
    try {
        const data = JSON.parse(cache)
        userInfo.value = data.userInfo || null
        userPlaylists.value = data.userPlaylists || []
    } catch (error) {
        // 缓存内容损坏时清掉，避免影响页面
        console.error(error)
        localStorage.removeItem(USER_CACHE_KEY)
    }
}

// 把登录状态写入浏览器缓存
function saveUserToCache() {
    localStorage.setItem(
        USER_CACHE_KEY,
        JSON.stringify({
            userInfo: userInfo.value,
            userPlaylists: userPlaylists.value,
        }),
    )
}

// 页面初始化时恢复登录状态
loadUserFromCache()

// 点击登录：校验 uid 后请求后端接口
async function handleLogin() {
    // 请求未结束时直接返回，避免重复发起请求
    if (loginLoading.value) return
    // 去掉首尾空格，避免复制 uid 时带上空格导致请求失败
    const inputUid = uid.value.trim()
    if (!inputUid) {
        ElMessage.warning('网易云uid不能为空')
        return
    }
    loginLoading.value = true
    try {
        // 对接后端接口
        const res = await http.get('/user/detail', {
            params: { uid: inputUid },
        })
        const profile = res.data && res.data.profile
        if (!profile) {
            // 接口返回了错误信息（如 uid 格式不正确）
            const message = res.data && res.data.message
            ElMessage.error(
                message ? `登录失败：${message}` : '未获取到用户信息，请检查 uid 是否正确',
            )
            return
        }
        userInfo.value = {
            nickname: profile.nickname,
            avatar: profile.avatarUrl || coverImg,
        }
        // 获取用户歌单，只保留该用户创建的歌单；歌单请求失败不影响登录
        try {
            const playlistRes = await http.get('/user/playlist', {
                params: { uid: inputUid },
            })
            const list = (playlistRes.data && playlistRes.data.playlist) || []
            userPlaylists.value = list.filter(
                (item) => item.creator && item.creator.userId === profile.userId,
            )
        } catch (error) {
            console.error(error)
            userPlaylists.value = []
        }
        loginVisible.value = false
        // 登录成功后写入缓存，刷新页面仍保持登录
        saveUserToCache()
    } catch (error) {
        console.error(error)
        // 区分「用户不存在 / uid 格式不对」和「后端服务未启动」，给出准确提示
        if (error.response && error.response.status === 404) {
            ElMessage.error('未找到该用户，请检查 uid 是否正确')
        } else if (error.response) {
            ElMessage.error(`登录失败：后端接口异常（${error.response.status}）`)
        } else {
            ElMessage.error('登录失败，请确认后端服务已启动')
        }
    } finally {
        // 无论成功失败都要复位 loading
        loginLoading.value = false
    }
}
// 注销弹窗
const logoutVisible = ref(false)

// 点击用户信息：未登录时打开登录框，已登录时打开注销确认框
function handleUserClick() {
    if (userInfo.value) {
        logoutVisible.value = true
    } else {
        // 每次打开登录框都清空输入，避免残留上一次的 uid
        uid.value = ''
        loginVisible.value = true
    }
}

// 确认注销：清空登录信息，恢复未登录状态
function handleLogout() {
    userInfo.value = null
    userPlaylists.value = []
    logoutVisible.value = false
    // 同时清除浏览器缓存里的登录状态
    localStorage.removeItem(USER_CACHE_KEY)
}

// 换肤弹窗
const skinVisible = ref(false)

// 皮肤列表：key 对应主题类名，color 用于弹窗中的圆点
const skins = [
    { name: '深色', key: 'dark', color: '#2b2b2b' },
    { name: '浅色', key: 'light', color: '#f0f0f0' },
    { name: '红色', key: 'red', color: 'rgb(215, 77, 69)' },
]

// 当前皮肤（从浏览器缓存恢复，默认红色）
const skin = ref(localStorage.getItem('wyy_skin') || '红色')

// 当前皮肤对应的主题类名
const themeClass = computed(() => {
    const target = skins.find((item) => item.name === skin.value)
    return `theme-${target ? target.key : 'red'}`
})

// 切换皮肤并写入浏览器缓存
function selectSkin(item) {
    skin.value = item.name
    localStorage.setItem('wyy_skin', item.name)
    skinVisible.value = false
}

const router = useRouter()
const route = useRoute()

// 侧边栏菜单
const menus = [
    { name: '发现音乐', component: IconDiscover, path: '/' },
    { name: '推荐歌单', icon: 'icon-gedan', path: '/recommend' },
    { name: '最新音乐', icon: 'icon-yinle', path: '/new' },
]
// 当前选中的菜单
const activeMenu = ref('发现音乐')

// 点击菜单：切换高亮并跳转路由
function handleMenuClick(menu) {
    activeMenu.value = menu.name
    if (menu.path && menu.path !== route.path) {
        router.push(menu.path)
    }
}

// 点击创建的歌单：跳转到对应歌单详情页
function handleCreatedClick(item) {
    const path = `/playlist/${item.id}`
    if (route.path !== path) {
        router.push(path)
    }
}

// 顶部前进/后退按钮的可用状态
const canBack = ref(false)
const canForward = ref(false)
let lastHistoryPosition = null
let backCount = 0
let forwardCount = 0

// 根据浏览器历史位置的变化，判断能否后退/前进
watch(
    () => route.fullPath,
    async () => {
        await nextTick()
        const position = window.history.state && window.history.state.position
        if (typeof position !== 'number') return
        if (lastHistoryPosition !== null) {
            const delta = position - lastHistoryPosition
            if (delta > 0) {
                // 新开一条记录：可后退次数 +1，前进栈被清空
                backCount += 1
                forwardCount = 0
            } else if (delta < 0) {
                // 后退：可后退次数减少，可前进次数增加
                backCount = Math.max(0, backCount + delta)
                forwardCount += -delta
            }
        }
        lastHistoryPosition = position
        canBack.value = backCount > 0
        canForward.value = forwardCount > 0
    },
    { immediate: true },
)

// 后退：没有历史记录时不做任何处理
function goBack() {
    if (canBack.value) router.back()
}

// 前进：没有前进记录时不做任何处理
function goForward() {
    if (canForward.value) router.forward()
}

// 地址栏关键词变化时（直接打开搜索页、浏览器前进后退等），把关键词同步到搜索框
watch(
    () => route.query.keywords,
    (value) => {
        if (route.path === '/search' && value) {
            keyword.value = String(value)
        }
    },
    { immediate: true },
)

// 路由变化时同步高亮
watch(
    () => route.path,
    (path) => {
        const target = menus.find((menu) => menu.path === path)
        // 不在菜单路径上（如歌单详情页）时取消菜单高亮
        activeMenu.value = target ? target.name : ''
    },
    { immediate: true },
)

// 播放器状态（播放列表、当前歌曲、播放进度等统一放在 store 中管理）
const player = usePlayerStore()

// 播放进度百分比
const progress = computed(() => {
    if (!player.duration) return 0
    return (player.currentTime / player.duration) * 100
})

// 时间格式化：秒 -> mm:ss
function formatTime(seconds) {
    const total = Math.floor(seconds || 0)
    const min = String(Math.floor(total / 60)).padStart(2, '0')
    const sec = String(total % 60).padStart(2, '0')
    return `${min}:${sec}`
}

// 音量滑块：与播放器音量双向同步
const volume = computed({
    get: () => player.volume,
    set: (value) => player.setVolume(value),
})

// 播放 / 暂停
function togglePlay() {
    player.togglePlay()
}

// 点击进度条跳转到对应播放进度
function handleProgressClick(event) {
    if (!player.duration) return
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = (event.clientX - rect.left) / rect.width
    player.seek(ratio * player.duration)
}

// 打开 / 关闭播放列表弹窗，打开时默认选中当前播放的歌曲
function togglePlaylistPanel() {
    playlistVisible.value = !playlistVisible.value
    if (playlistVisible.value) {
        playlistSelectedIndex.value = player.currentIndex >= 0 ? player.currentIndex : 0
    }
}

// 点击播放列表中的歌曲：选中并播放
function handlePlaylistRowClick(index) {
    playlistSelectedIndex.value = index
    player.playAt(index)
}

// 点击上移 / 下移 / 删除按钮：同步更新选中下标
function handleMoveUp(index) {
    if (index <= 0) return
    playlistSelectedIndex.value = index
    player.moveUp(index)
    playlistSelectedIndex.value = index - 1
}

function handleMoveDown(index) {
    if (index >= player.playlist.length - 1) return
    playlistSelectedIndex.value = index
    player.moveDown(index)
    playlistSelectedIndex.value = index + 1
}

function handleRemove(index) {
    playlistSelectedIndex.value = index
    player.removeAt(index)
    if (playlistSelectedIndex.value > player.playlist.length - 1) {
        playlistSelectedIndex.value = Math.max(0, player.playlist.length - 1)
    }
}

// 播放列表弹窗的键盘操作：↑/↓ 移动选中歌曲，Delete 删除选中歌曲
function handleKeydown(event) {
    if (!playlistVisible.value || !player.playlist.length) return
    const target = event.target
    const tagName = target && target.tagName
    // 输入框内不拦截按键
    if (tagName === 'INPUT' || tagName === 'TEXTAREA' || (target && target.isContentEditable)) {
        return
    }
    if (event.key === 'ArrowUp') {
        event.preventDefault()
        if (playlistSelectedIndex.value > 0) {
            player.moveUp(playlistSelectedIndex.value)
            playlistSelectedIndex.value -= 1
        }
    } else if (event.key === 'ArrowDown') {
        event.preventDefault()
        if (playlistSelectedIndex.value < player.playlist.length - 1) {
            player.moveDown(playlistSelectedIndex.value)
            playlistSelectedIndex.value += 1
        }
    } else if (event.key === 'Delete') {
        event.preventDefault()
        player.removeAt(playlistSelectedIndex.value)
        // 删除后修正选中下标，避免越界
        if (playlistSelectedIndex.value > player.playlist.length - 1) {
            playlistSelectedIndex.value = Math.max(0, player.playlist.length - 1)
        }
    }
}

// 播放列表长度变化时修正选中下标，避免越界
watch(
    () => player.playlist.length,
    (length) => {
        if (!length) {
            playlistSelectedIndex.value = 0
        } else if (playlistSelectedIndex.value > length - 1) {
            playlistSelectedIndex.value = length - 1
        }
    },
)
</script>

<template>
    <div class="app-page" :class="themeClass">
        <el-container class="container">
            <el-header class="header">
                <div class="header-left">
                    <i class="iconfont icon-icon-honglvdeng window-dots"></i>
                    <div class="nav-arrows">
                        <i
                            class="iconfont icon-xiangzuojiantou"
                            :class="{ disabled: !canBack }"
                            @click="goBack"
                        ></i>
                        <i
                            class="iconfont icon-youjiantou"
                            :class="{ disabled: !canForward }"
                            @click="goForward"
                        ></i>
                    </div>
                </div>
                <div class="header-right">
                    <!-- 搜索框 + 搜索弹窗 -->
                    <div class="search-wrap" ref="searchWrapRef">
                        <el-input
                            v-model="keyword"
                            class="search-input"
                            placeholder="搜索"
                            :prefix-icon="Search"
                            @focus="openSearchPanel"
                            @keyup.enter="handleSearch(keyword)"
                        />
                        <div v-if="searchPanelVisible" class="search-panel">
                            <!-- 热门搜索 -->
                            <p class="panel-title">热门搜索</p>
                            <div class="tag-list">
                                <span
                                    v-for="item in hotSearches"
                                    :key="item"
                                    class="search-tag"
                                    @click="handleSearch(item)"
                                >
                                    {{ item }}
                                </span>
                            </div>
                            <!-- 搜索历史（保存在浏览器缓存中） -->
                            <template v-if="searchHistory.length">
                                <div class="panel-title-row">
                                    <p class="panel-title">搜索历史</p>
                                    <span class="clear-btn" @click.stop="clearSearchHistory">清空</span>
                                </div>
                                <div class="tag-list">
                                    <span
                                        v-for="item in searchHistory"
                                        :key="item"
                                        class="search-tag"
                                        @click="handleSearch(item)"
                                    >
                                        {{ item }}
                                    </span>
                                </div>
                            </template>
                        </div>
                    </div>
                    <el-popover
                        v-model:visible="skinVisible"
                        placement="bottom-end"
                        :width="210"
                        trigger="click"
                        popper-class="skin-popover"
                    >
                        <template #reference>
                            <i class="iconfont icon-huanfu skin"></i>
                        </template>
                        <div class="skin-list">
                            <div
                                v-for="item in skins"
                                :key="item.name"
                                class="skin-item"
                                @click="selectSkin(item)"
                            >
                                <span
                                    class="skin-dot"
                                    :class="{ active: skin === item.name }"
                                    :style="{ backgroundColor: item.color }"
                                ></span>
                                <span class="skin-name">{{ item.name }}</span>
                            </div>
                        </div>
                    </el-popover>
                </div>
            </el-header>
            <el-container class="content-container">
                <el-aside width="280px" class="aside">
                    <div class="user-info" @click="handleUserClick">
                        <template v-if="userInfo">
                            <img class="user-avatar" :src="userInfo.avatar" :alt="userInfo.nickname" />
                            <span class="login-text">{{ userInfo.nickname }}</span>
                        </template>
                        <template v-else>
                            <i class="iconfont icon-yonghu avatar"></i>
                            <span class="login-text">未登录</span>
                        </template>
                    </div>
                    <ul class="menu-list">
                        <li
                            v-for="menu in menus"
                            :key="menu.name"
                            class="menu-item"
                            :class="{ active: activeMenu === menu.name }"
                            @click="handleMenuClick(menu)"
                        >
                            <component v-if="menu.component" :is="menu.component"></component>
                            <i v-else class="iconfont" :class="menu.icon"></i>
                            <span>{{ menu.name }}</span>
                        </li>
                    </ul>

                    <!-- 登录后显示创建的歌单 -->
                    <div v-if="userInfo" class="created-box">
                        <p class="created-title">创建的歌单</p>
                        <ul class="menu-list">
                            <li
                                v-for="item in userPlaylists"
                                :key="item.id"
                                class="menu-item created-item"
                                :class="{ active: route.path === `/playlist/${item.id}` }"
                                @click="handleCreatedClick(item)"
                            >
                                <i class="iconfont icon-gedan"></i>
                                <span>{{ item.name }}</span>
                            </li>
                        </ul>
                    </div>
                </el-aside>
                <el-main class="main">
                    <router-view></router-view>
                </el-main>
            </el-container>

            <!-- 底部播放条 -->
            <footer class="player-bar">
                <div class="progress-line" @click="handleProgressClick">
                    <div class="progress-inner" :style="{ width: progress + '%' }"></div>
                </div>

                <!-- 左侧歌曲信息 -->
                <div class="player-song">
                    <template v-if="player.currentSong">
                        <img
                            class="player-thumb"
                            :src="player.currentSong.cover || coverImg"
                            :alt="player.currentSong.name"
                        />
                        <div class="player-meta">
                            <p class="player-name">
                                {{ player.currentSong.name }}
                                <span class="player-singer">- {{ player.currentSong.singer }}</span>
                            </p>
                            <p class="player-time">
                                {{ formatTime(player.currentTime) }} /
                                {{ formatTime(player.duration) }}
                            </p>
                        </div>
                    </template>
                    <template v-else>
                        <img class="player-thumb" :src="coverImg" alt="暂未播放歌曲" />
                        <div class="player-meta">
                            <p class="player-name">暂未播放歌曲</p>
                            <p class="player-time">00:00 / 00:00</p>
                        </div>
                    </template>
                </div>

                <!-- 中间控制按钮 -->
                <div class="player-controls">
                    <i
                        class="iconfont icon-shangyiqu ctrl-icon"
                        :class="{ disabled: !player.playlist.length }"
                        @click="player.prev()"
                    ></i>
                    <button class="play-btn" @click="togglePlay">
                        <span v-if="player.playing" class="pause-icon"><i></i><i></i></span>
                        <i v-else class="iconfont icon-bofang-copy"></i>
                    </button>
                    <i
                        class="iconfont icon-shangyiqu ctrl-icon next-icon"
                        :class="{ disabled: !player.playlist.length }"
                        @click="player.next()"
                    ></i>
                </div>

                <!-- 右侧工具栏 -->
                <div class="player-tools">
                    <span
                        ref="playlistBtnRef"
                        class="playlist-btn"
                        :class="{ active: playlistVisible }"
                        @click="togglePlaylistPanel"
                    >
                        <i class="iconfont icon-gedan"></i>
                        播放列表
                    </span>
                    <i class="iconfont icon-shunxubofang tool-icon"></i>
                    <i class="iconfont icon-yinliang tool-icon"></i>
                    <el-slider v-model="volume" class="volume-slider" :show-tooltip="false" />
                </div>

                <!-- 播放列表弹窗 -->
                <div v-if="playlistVisible" ref="playlistPanelRef" class="playlist-panel">
                    <div class="playlist-head">
                        <span>播放列表</span>
                        <span class="playlist-count">({{ player.playlist.length }})</span>
                    </div>
                    <div v-if="player.playlist.length" class="playlist-songs">
                        <div
                            v-for="(item, index) in player.playlist"
                            :key="item.id"
                            class="playlist-song"
                            :class="{
                                active: index === player.currentIndex,
                                selected: index === playlistSelectedIndex,
                            }"
                            @click="handlePlaylistRowClick(index)"
                        >
                            <i
                                v-if="index === player.currentIndex"
                                class="iconfont icon-yinliang song-playing"
                            ></i>
                            <span class="song-name">{{ item.name }}</span>
                            <span class="song-duration">
                                {{ formatTime((item.durationMs || 0) / 1000) }}
                            </span>
                            <!-- 上移 / 下移 / 删除 -->
                            <span class="song-actions">
                                <el-icon
                                    class="action-icon"
                                    :class="{ disabled: index === 0 }"
                                    title="上移"
                                    @click.stop="handleMoveUp(index)"
                                >
                                    <ArrowUp />
                                </el-icon>
                                <el-icon
                                    class="action-icon"
                                    :class="{ disabled: index === player.playlist.length - 1 }"
                                    title="下移"
                                    @click.stop="handleMoveDown(index)"
                                >
                                    <ArrowDown />
                                </el-icon>
                                <el-icon
                                    class="action-icon delete"
                                    title="删除"
                                    @click.stop="handleRemove(index)"
                                >
                                    <Delete />
                                </el-icon>
                            </span>
                        </div>
                    </div>
                    <div v-else class="playlist-empty">播放列表为空</div>
                    <div class="playlist-foot">
                        <span class="playlist-hint">↑↓ 移动 · Delete 删除</span>
                        <span class="clear-playlist" @click="player.clearPlaylist()">清空</span>
                    </div>
                </div>
            </footer>

            <!-- 登录弹窗 -->
            <el-dialog
                v-model="loginVisible"
                class="login-dialog"
                width="400px"
                align-center
                :show-close="false"
            >
                <template #header>
                    <div class="login-header">
                        <span>登录</span>
                        <span class="login-close" @click="loginVisible = false">×</span>
                    </div>
                </template>
                <div class="login-body">
                    <el-input v-model="uid" class="uid-input" placeholder="请输入您的网易云uid" />
                    <div class="login-tips">
                        <p>
                            1、请
                            <a href="http://music.163.com" target="_blank">点我(http://music.163.com)</a>
                            打开网易云音乐官网
                        </p>
                        <p>2、点击页面右上角的“登录”</p>
                        <p>3、点击您的头像，进入我的主页</p>
                        <p>4、复制浏览器地址栏 /user/home?id= 后面的数字（网易云 UID）</p>
                    </div>
                    <button class="login-submit" :disabled="loginLoading" @click="handleLogin">
                        <!-- 请求中显示 loading 文案，同时按钮禁用防止重复提交 -->
                        <span v-if="loginLoading" class="loading-dot"></span>
                        {{ loginLoading ? '登录中...' : '登录' }}
                    </button>
                </div>
            </el-dialog>

            <!-- 注销确认弹窗 -->
            <el-dialog
                v-model="logoutVisible"
                class="login-dialog"
                width="400px"
                align-center
                :show-close="false"
            >
                <template #header>
                    <div class="login-header">
                        <span>提示</span>
                        <span class="login-close" @click="logoutVisible = false">×</span>
                    </div>
                </template>
                <div class="login-body">
                    <p class="logout-text">确定要注销吗？</p>
                    <button class="login-submit" @click="handleLogout">确认</button>
                </div>
            </el-dialog>
        </el-container>
    </div>
</template>

<style scoped>
/* 写css代码 */

.app-page {
    height: 100vh;
    width: 100vw;
    overflow: hidden;
    /* 主题变量：默认红色皮肤 */
    --theme-color: rgb(215, 77, 69);
    --header-bg: rgb(215, 77, 69);
    --header-text: #fff;
    --header-input-bg: rgba(255, 255, 255, 0.18);
    --header-input-bg-hover: rgba(255, 255, 255, 0.28);
    --header-input-text: #fff;
    --header-input-placeholder: rgba(255, 255, 255, 0.6);
}
/* 深色皮肤：黑色主题色 + 黑色头部 */
.app-page.theme-dark {
    --theme-color: #2b2b2b;
    --header-bg: #2b2b2b;
}
/* 浅色皮肤：灰色主题色 + 浅色头部（深色文字） */
.app-page.theme-light {
    --theme-color: #666;
    --header-bg: #f0f0f0;
    --header-text: #333;
    --header-input-bg: rgba(0, 0, 0, 0.06);
    --header-input-bg-hover: rgba(0, 0, 0, 0.1);
    --header-input-text: #333;
    --header-input-placeholder: #999;
}
.container {
    height: 100%;
    width: 100%;
}
.content-container {
    /* 允许内部区域滚动，避免内容被裁掉 */
    min-height: 0;
}
.header {
    height: 66px;
    width: 100%;
    background-color: var(--header-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    transition: background-color 0.2s;
}
.header-left {
    display: flex;
    align-items: center;
}
.window-dots {
    font-size: 24px;
    line-height: 1;
    /* 用渐变裁切给三个圆点分别上红、黄、绿 */
    background: linear-gradient(90deg, #ed655a 0 33%, #e0c04c 33% 66%, #5bbd4b 66% 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
}
.nav-arrows {
    display: flex;
    align-items: center;
    gap: 22px;
    margin-left: 46px;
}
.nav-arrows .iconfont {
    font-size: 22px;
    color: var(--header-text);
    opacity: 0.75;
    cursor: pointer;
    transition:
        color 0.2s,
        opacity 0.2s;
}
.nav-arrows .iconfont:hover {
    opacity: 1;
}
/* 没有历史记录时置灰禁用 */
.nav-arrows .iconfont.disabled,
.nav-arrows .iconfont.disabled:hover {
    opacity: 0.35;
    cursor: not-allowed;
}
.header-right {
    display: flex;
    align-items: center;
    gap: 20px;
}
.search-wrap {
    position: relative;
}
.search-input {
    width: 170px;
}
/* 搜索弹窗 */
.search-panel {
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    z-index: 100;
    width: 420px;
    padding: 14px 16px 16px;
    border-radius: 8px;
    background-color: #fff;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}
.panel-title {
    margin-bottom: 10px;
    font-size: 13px;
    color: #666;
}
.panel-title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16px;
    margin-bottom: 10px;
}
.panel-title-row .panel-title {
    margin-bottom: 0;
}
.clear-btn {
    font-size: 12px;
    color: #999;
    cursor: pointer;
    transition: color 0.2s;
}
.clear-btn:hover {
    color: var(--theme-color);
}
.tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}
.search-tag {
    padding: 6px 14px;
    border: 1px solid #e4e4e4;
    border-radius: 4px;
    font-size: 13px;
    color: #333;
    cursor: pointer;
    transition:
        color 0.2s,
        border-color 0.2s;
}
.search-tag:hover {
    color: var(--theme-color);
    border-color: var(--theme-color);
}
.search-input :deep(.el-input__wrapper) {
    height: 32px;
    padding: 0 10px;
    background-color: var(--header-input-bg);
    box-shadow: none;
    border-radius: 6px;
}
.search-input :deep(.el-input__wrapper:hover),
.search-input :deep(.el-input__wrapper.is-focus) {
    background-color: var(--header-input-bg-hover);
    box-shadow: none;
}
.search-input :deep(.el-input__inner) {
    color: var(--header-input-text);
    font-size: 13px;
}
.search-input :deep(.el-input__inner)::placeholder {
    color: var(--header-input-placeholder);
}
.search-input :deep(.el-input__prefix) {
    color: var(--header-input-placeholder);
    font-size: 15px;
}
.skin {
    font-size: 20px;
    color: var(--header-text);
    cursor: pointer;
}
.aside {
    background-color: rgb(237, 237, 237);
    width: 280px;
    overflow-y: auto;
}
.user-info {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 18px 16px;
}
.avatar {
    font-size: 20px;
    color: #666;
}
.login-text {
    font-size: 13px;
    color: #333;
}
.user-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;
}
.created-box {
    margin-top: 10px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
    padding-top: 10px;
}
.created-title {
    padding: 6px 16px;
    font-size: 12px;
    color: #999;
}
.created-item {
    font-size: 13px;
    color: #333;
}
.menu-list {
    list-style: none;
}
.menu-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    font-size: 14px;
    color: #333;
    cursor: pointer;
    transition: background-color 0.2s;
}
.menu-item .iconfont {
    font-size: 16px;
}
.menu-item:hover {
    background-color: rgba(0, 0, 0, 0.04);
}
.menu-item.active {
    color: var(--theme-color);
}
.main {
    background-color: #fff;
    padding: 20px 20px 32px;
    overflow-y: auto;
    min-height: 0;
}

/* 底部播放条 */
.player-bar {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 66px;
    padding: 0 20px;
    background-color: #fff;
    border-top: 1px solid #e8e8e8;
}
.progress-line {
    position: absolute;
    top: -1px;
    left: 0;
    right: 0;
    height: 3px;
    background-color: #eee;
    cursor: pointer;
}
.progress-inner {
    height: 100%;
    background-color: var(--theme-color);
    transition: width 0.3s linear;
}
.player-song {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}
.player-thumb {
    width: 48px;
    height: 48px;
    flex-shrink: 0;
    border-radius: 6px;
    object-fit: cover;
    background-color: #f2f2f2;
}
.player-meta {
    min-width: 0;
}
.player-name {
    font-size: 13px;
    color: #333;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.player-singer {
    color: #999;
}
.player-time {
    margin-top: 4px;
    font-size: 11px;
    color: #999;
}
.player-controls {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 22px;
}
.ctrl-icon {
    display: inline-block;
    font-size: 20px;
    color: #333;
    cursor: pointer;
    transition: color 0.2s;
}
.ctrl-icon:hover {
    color: var(--theme-color);
}
/* 下一首图标：把上一首图标旋转 180 度 */
.next-icon {
    transform: rotate(180deg);
}
/* 播放列表为空时禁用上一首/下一首 */
.ctrl-icon.disabled,
.ctrl-icon.disabled:hover {
    color: #ccc;
    cursor: not-allowed;
}
.play-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border: none;
    border-radius: 50%;
    background-color: var(--theme-color);
    color: #fff;
    cursor: pointer;
    transition: background-color 0.2s;
}
.play-btn:hover {
    filter: brightness(0.92);
}
.play-btn .iconfont {
    font-size: 16px;
}
.pause-icon {
    display: flex;
    gap: 4px;
}
.pause-icon i {
    width: 3px;
    height: 12px;
    border-radius: 1px;
    background-color: #fff;
}
.player-tools {
    display: flex;
    align-items: center;
    gap: 16px;
}
.tool-icon {
    font-size: 18px;
    color: #666;
    cursor: pointer;
    transition: color 0.2s;
}
.tool-icon:hover {
    color: var(--theme-color);
}
.volume-slider {
    width: 120px;
}
.volume-slider :deep(.el-slider__runway) {
    height: 3px;
    background-color: #e8e8e8;
}
.volume-slider :deep(.el-slider__bar) {
    height: 3px;
    background-color: var(--theme-color);
}
.volume-slider :deep(.el-slider__button) {
    width: 12px;
    height: 12px;
    border-color: var(--theme-color);
}
/* 播放列表按钮 */
.playlist-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    color: #666;
    white-space: nowrap;
    cursor: pointer;
    transition: color 0.2s;
}
.playlist-btn:hover,
.playlist-btn.active {
    color: var(--theme-color);
}
.playlist-btn .iconfont {
    font-size: 16px;
}
/* 播放列表弹窗 */
.playlist-panel {
    position: absolute;
    right: 20px;
    bottom: calc(100% + 8px);
    z-index: 200;
    display: flex;
    flex-direction: column;
    width: 420px;
    max-height: 360px;
    border-radius: 8px;
    background-color: #fff;
    box-shadow: 0 2px 16px rgba(0, 0, 0, 0.16);
    overflow: hidden;
}
.playlist-head {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 12px 16px 8px;
    font-size: 14px;
    font-weight: 600;
    color: #333;
}
.playlist-count {
    font-size: 12px;
    font-weight: normal;
    color: #999;
}
.playlist-songs {
    flex: 1;
    overflow-y: auto;
    padding: 0 8px;
}
.playlist-song {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 8px;
    border-bottom: 1px solid #f2f2f2;
    font-size: 13px;
    color: #333;
    cursor: pointer;
    transition: background-color 0.2s;
}
.playlist-song:hover {
    background-color: #f7f7f7;
}
.playlist-song.selected {
    background-color: #efefef;
}
.playlist-song.active {
    color: var(--theme-color);
}
.song-playing {
    flex-shrink: 0;
    font-size: 13px;
    color: var(--theme-color);
}
.playlist-song .song-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.playlist-song .song-duration {
    flex-shrink: 0;
    font-size: 12px;
    color: #999;
}
/* 歌曲行操作按钮：上移 / 下移 / 删除 */
.song-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
}
.action-icon {
    font-size: 14px;
    color: #999;
    cursor: pointer;
    transition: color 0.2s;
}
.action-icon:hover {
    color: var(--theme-color);
}
.action-icon.disabled,
.action-icon.disabled:hover {
    color: #ddd;
    cursor: not-allowed;
}
.action-icon.delete:hover {
    color: #e8574a;
}
.playlist-empty {
    padding: 40px 0;
    text-align: center;
    font-size: 13px;
    color: #999;
}
.playlist-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    border-top: 1px solid #f2f2f2;
}
.playlist-hint {
    font-size: 11px;
    color: #bbb;
}
.clear-playlist {
    font-size: 13px;
    color: #666;
    cursor: pointer;
    transition: color 0.2s;
}
.clear-playlist:hover {
    color: var(--theme-color);
}
</style>

<style>
/* 登录弹窗（teleport 到 body，需用全局样式） */
.login-dialog {
    border-radius: 6px;
    padding: 0;
    overflow: hidden;
}
.login-dialog .el-dialog__header {
    margin: 0;
    padding: 0;
}
.login-dialog .el-dialog__body {
    padding: 0;
}
.login-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    background-color: #f7f7f7;
    border-bottom: 1px solid #eee;
    font-size: 14px;
    color: #333;
}
.login-close {
    font-size: 18px;
    line-height: 1;
    color: #999;
    cursor: pointer;
    transition: color 0.2s;
}
.login-close:hover {
    color: #333;
}
.login-body {
    padding: 18px 16px 16px;
}
.login-body .uid-input .el-input__wrapper {
    height: 34px;
    padding: 0 10px;
    background-color: #f5f5f5;
    box-shadow: none;
    border-radius: 4px;
}
.login-body .uid-input .el-input__inner {
    font-size: 12px;
    color: #333;
}
.login-body .uid-input .el-input__inner::placeholder {
    color: #bbb;
}
.login-tips {
    margin: 14px 0 18px;
    font-size: 12px;
    line-height: 22px;
    color: #333;
}
.login-tips a {
    color: #c23a32;
    text-decoration: underline;
}
.login-submit {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    height: 34px;
    border: none;
    border-radius: 4px;
    background-color: var(--theme-color);
    color: #fff;
    font-size: 13px;
    cursor: pointer;
    transition: background-color 0.2s;
}
.login-submit:hover {
    filter: brightness(0.92);
}
/* 请求中：禁用按钮，避免重复点击 */
.login-submit:disabled {
    background-color: #e39c96;
    cursor: not-allowed;
}
.login-submit:disabled:hover {
    background-color: #e39c96;
}
/* loading 小圆点旋转动画 */
.loading-dot {
    width: 12px;
    height: 12px;
    border: 2px solid rgba(255, 255, 255, 0.5);
    border-top-color: #fff;
    border-radius: 50%;
    animation: loading-spin 0.8s linear infinite;
}
@keyframes loading-spin {
    to {
        transform: rotate(360deg);
    }
}

/* 注销提示文案 */
.logout-text {
    margin: 4px 0 20px;
    font-size: 13px;
    color: #333;
}

/* 换肤弹窗 */
.skin-popover.el-popover {
    padding: 16px 10px 12px;
    border-radius: 6px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
}
.skin-list {
    display: flex;
    justify-content: space-around;
}
.skin-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    cursor: pointer;
}
.skin-dot {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    border: 1px solid rgba(0, 0, 0, 0.08);
    transition: box-shadow 0.2s;
}
.skin-dot.active {
    box-shadow: 0 0 0 2px #fff, 0 0 0 3px var(--theme-color);
}
.skin-name {
    font-size: 12px;
    color: #333;
}
</style>
