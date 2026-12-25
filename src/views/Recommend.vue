<template>
    <div class="recommend-box">
        <!-- 顶部精品歌单横幅 -->
        <div class="banner">
            <img class="banner-cover" :src="banner.cover" alt="精品歌单" />
            <div class="banner-content">
                <span class="badge">精品歌单</span>
                <h3>{{ banner.name }}</h3>
                <p class="desc">{{ banner.desc }}</p>
            </div>
        </div>

        <!-- 分类标签 -->
        <div class="tabs">
            <span
                v-for="item in categories"
                :key="item"
                class="tab"
                :class="{ active: activeCategory === item }"
                @click="activeCategory = item"
            >
                {{ item }}
            </span>
        </div>

        <!-- 歌单列表 -->
        <div class="card-list">
            <div
                v-for="item in pageList"
                :key="item.id"
                class="card-item"
                @click="router.push(`/playlist/${item.id}`)"
            >
                <img :src="item.cover" :alt="item.name" />
                <p>{{ item.name }}</p>
            </div>
        </div>

        <!-- 分页 -->
        <div class="pager">
            <el-pagination
                v-model:current-page="currentPage"
                :page-size="pageSize"
                :total="total"
                layout="prev, pager, next"
            />
        </div>
    </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import http from '@/api/http'
import coverImg from '@/assets/image/OIP-C.webp'

const router = useRouter()

// 分类
const categories = [
    '全部',
    '欧美',
    '华语',
    '流行',
    '说唱',
    '摇滚',
    '民谣',
    '电子',
    '轻音乐',
    '影视原声',
    'ACG',
    '怀旧',
    '治愈',
    '旅行',
]
const activeCategory = ref('全部')

// 分页配置：每页 50 条
const pageSize = 50
const currentPage = ref(1)
const total = ref(700)

// 歌单列表数据（来自排行榜接口）
const pageList = ref([])

// 顶部精品歌单横幅
const banner = ref({
    name: '倾吐隐秘情绪 | 百位R&B歌手精选',
    desc: '节奏布鲁斯（英语：Rhythm and Blues，简称：R&B或RnB），又称节奏怨曲。精选华语与欧美的节奏布鲁斯作品，适合深夜单曲循环。',
    cover: coverImg,
})

// 获取精品歌单（横幅）
async function getHighQuality() {
    try {
        const res = await http.get('/top/playlist/highquality', {
            params: { limit: 1 },
        })
        const list = (res.data && res.data.playlists) || []
        if (!list.length) return
        const item = list[0]
        banner.value = {
            name: item.name,
            desc: item.description || '暂无简介',
            cover: item.coverImgUrl,
        }
    } catch (error) {
        console.error(error)
    }
}

// 按分类 + 页码获取歌单列表
async function getPlaylists() {
    try {
        const res = await http.get('/top/playlist', {
            params: {
                cat: activeCategory.value,
                limit: pageSize,
                offset: (currentPage.value - 1) * pageSize,
            },
        })
        const list = (res.data && res.data.playlists) || []
        pageList.value = list.map((item) => ({
            id: item.id,
            name: item.name,
            cover: item.coverImgUrl,
        }))
        // 接口返回总数时同步分页总数
        if (typeof res.data.total === 'number') {
            total.value = res.data.total
        }
    } catch (error) {
        console.error(error)
    }
}

// 切换分类时回到第一页并重新请求
watch(activeCategory, () => {
    currentPage.value = 1
    getPlaylists()
})

// 切换页码时重新请求
watch(currentPage, getPlaylists)

onMounted(() => {
    getHighQuality()
    getPlaylists()
})
</script>

<style scoped>
.recommend-box {
    padding-bottom: 10px;
}

/* 顶部横幅 */
.banner {
    display: flex;
    gap: 22px;
    padding: 18px 24px;
    border-radius: 8px;
    background: linear-gradient(90deg, #6b2a21 0%, #a8483d 50%, #c0756a 100%);
    color: #fff;
}
.banner-cover {
    width: 84px;
    height: 84px;
    flex-shrink: 0;
    border-radius: 4px;
    object-fit: cover;
}
.banner-content {
    min-width: 0;
}
.badge {
    display: inline-block;
    padding: 2px 10px;
    border: 1px solid rgba(255, 255, 255, 0.55);
    border-radius: 12px;
    font-size: 12px;
    color: #f4d6cb;
}
.banner-content h3 {
    margin: 10px 0 8px;
    font-size: 16px;
    font-weight: 600;
}
.desc {
    font-size: 12px;
    line-height: 20px;
    color: rgba(255, 255, 255, 0.75);
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

/* 分类标签 */
.tabs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 24px;
    margin: 26px 0 18px;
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

/* 歌单网格 */
.card-list {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 24px 20px;
}
.card-item {
    cursor: pointer;
}
.card-item img {
    display: block;
    width: 100%;
    aspect-ratio: 1 / 1;
    object-fit: cover;
    border-radius: 4px;
    background-color: #f2f2f2;
    transition: opacity 0.2s;
}
.card-item:hover img {
    opacity: 0.85;
}
.card-item p {
    margin-top: 8px;
    font-size: 12px;
    line-height: 18px;
    color: #666;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* 分页 */
.pager {
    display: flex;
    justify-content: flex-end;
    margin: 30px 0 10px;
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
