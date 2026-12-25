<template>
    <!-- 所有的.vue文件都要引入App.vue文件中显示 -->
    <!-- 写HTML代码 -->
    <!-- 轮播图 -->
    <div class="swiper">
        <Swiper
            :modules="[EffectCoverflow, Navigation, Autoplay, Pagination]"
            effect="coverflow"
            :grab-cursor="true"
            :centered-slides="true"
            :slides-per-view="'auto'"
            :loop="true"
            :coverflow-effect="{
                rotate: 0,
                stretch: 130,
                depth: 30,
                modifier: 1,
                scale: 0.88,
                slideShadows: true,
            }"
            :navigation="{ prevEl: '.banner-prev', nextEl: '.banner-next' }"
            :autoplay="{ delay: 3000 }"
            :pagination="{ el: '.banner-pagination', clickable: true }"
        >
            <SwiperSlide v-for="(item, index) in banners" :key="index">
                <div class="slide-content">
                    <img class="slide-img" :src="item.pic" :alt="item.typeTitle" />
                    <span class="slide-tag">{{ item.typeTitle }}</span>
                </div>
            </SwiperSlide>
        </Swiper>
        <div class="banner-prev">
            <i class="iconfont icon-xiangzuojiantou"></i>
        </div>
        <div class="banner-next">
            <i class="iconfont icon-youjiantou"></i>
        </div>
        <div class="banner-pagination"></div>
    </div>
    <div class="swiper-box">
        <div class="recommend-box">
            <h4>推荐歌单</h4>
            <div class="card-list">
                <div
                    v-for="item in playlists"
                    :key="item.id"
                    class="card-item"
                    @click="router.push(`/playlist/${item.id}`)"
                >
                    <img :src="item.cover" :alt="item.name" />
                    <p>{{ item.name }}</p>
                </div>
            </div>
        </div>
        <div class="new-music-box">
            <h4>最新音乐</h4>
            <div class="music-list">
                <div
                    v-for="(song, index) in newSongs"
                    :key="song.id"
                    class="music-item"
                    @click="player.addAndPlay(song)"
                >
                    <span class="index">{{ String(index + 1).padStart(2, '0') }}</span>
                    <div class="cover">
                        <img :src="song.cover" :alt="song.name" />
                        <i class="iconfont icon-bofang-copy play-btn"></i>
                    </div>
                    <div class="music-info">
                        <p class="song-name">{{ song.name }}</p>
                        <p class="singer">{{ song.singer }}</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
//script标签上的 setup属性是setup函数的简写
//引入轮播图
import { Swiper, SwiperSlide } from 'swiper/vue'
import { EffectCoverflow, Navigation, Autoplay, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/effect-coverflow'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import coverImg from '@/assets/image/OIP-C.webp'
import { useRouter } from 'vue-router'
import { ref, onMounted } from 'vue'
import http from '@/api/http'
import { playlists as allPlaylists } from '@/data/playlists'
import { usePlayerStore } from '@/stores/player'

const router = useRouter()
const player = usePlayerStore()

// 轮播图数据（来自首页板块接口）
const banners = ref([])

// 接口异常时的兜底数据，避免轮播区域空白
const fallbackBanners = [
    { pic: coverImg, typeTitle: '新歌首发', url: '' },
    { pic: coverImg, typeTitle: '全新专辑', url: '' },
    { pic: coverImg, typeTitle: '影视原声', url: '' },
]

// 获取首页轮播图：取 blockCode 为 HOMEPAGE_BANNER 的板块
async function getBanners() {
    try {
        const res = await http.get('/homepage/block/page', {
            params: { refresh: false, cursor: '' },
        })
        const blocks = (res.data && res.data.data && res.data.data.blocks) || []
        const bannerBlock = blocks.find((block) => block.blockCode === 'HOMEPAGE_BANNER')
        const list = (bannerBlock && bannerBlock.extInfo && bannerBlock.extInfo.banners) || []
        banners.value = list.map((item) => ({
            pic: item.pic,
            typeTitle: item.typeTitle,
            url: item.url,
        }))
        // 接口没返回数据时用兜底数据
        if (!banners.value.length) {
            banners.value = fallbackBanners
        }
    } catch (error) {
        console.error(error)
        banners.value = fallbackBanners
    }
}

onMounted(getBanners)

// 推荐歌单数据（来自推荐歌单接口）
const playlists = ref([])

// 最新音乐数据（来自最新音乐接口）
const newSongs = ref([])

// 获取推荐歌单
async function getPlaylists() {
    try {
        const res = await http.get('/personalized', {
            params: { limit: 10 },
        })
        const list = (res.data && res.data.result) || []
        playlists.value = list.map((item) => ({
            id: item.id,
            name: item.name,
            cover: item.picUrl,
        }))
    } catch (error) {
        console.error(error)
    }
    // 接口无数据时用本地数据兜底
    if (!playlists.value.length) {
        playlists.value = allPlaylists.slice(0, 10)
    }
}

// 获取最新音乐
async function getNewSongs() {
    try {
        const res = await http.get('/personalized/newsong', {
            params: { limit: 10 },
        })
        const list = (res.data && res.data.result) || []
        newSongs.value = list.map((item) => ({
            id: item.id,
            name: item.name,
            // 多个歌手用 / 连接
            singer: ((item.song && item.song.artists) || []).map((artist) => artist.name).join('/'),
            cover: item.picUrl,
            durationMs: (item.song && (item.song.duration || item.song.dt)) || 0,
        }))
    } catch (error) {
        console.error(error)
    }
    // 接口无数据时用本地数据兜底
    if (!newSongs.value.length) {
        newSongs.value = allPlaylists.slice(0, 10).map((item) => ({
            id: item.id,
            name: item.name,
            singer: '未知歌手',
            cover: item.cover,
            durationMs: 0,
        }))
    }
}

onMounted(() => {
    getBanners()
    getPlaylists()
    getNewSongs()
})


</script>
<style scoped>
/* 写css代码 */

.swiper {
    position: relative;
    width: 100%;
    height: 280px;
    padding-top: 20px;
    padding-bottom: 40px;
}
.swiper-slide {
    width: 360px;
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.slide-content {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: 8px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
    transition:
        transform 0.3s,
        box-shadow 0.3s;
}
.swiper-slide-active .slide-content {
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.28);
}
/* 只保留左右各一张，更远的卡片淡出 */
.swiper-slide:not(.swiper-slide-active):not(.swiper-slide-prev):not(.swiper-slide-next) {
    opacity: 0;
    pointer-events: none;
}
/* 轮播图图片 */
.slide-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
}
/* 右下角标签（演出 / 新歌首发等） */
.slide-tag {
    position: absolute;
    right: 8px;
    bottom: 8px;
    padding: 2px 8px;
    border-radius: 10px;
    background-color: rgba(0, 0, 0, 0.35);
    color: #fff;
    font-size: 12px;
    line-height: 18px;
}
/* 左右切换箭头 */
.banner-prev,
.banner-next {
    position: absolute;
    top: 120px;
    transform: translateY(-50%);
    z-index: 10;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background-color: rgba(0, 0, 0, 0.18);
    color: #fff;
    font-size: 16px;
    cursor: pointer;
    transition: background-color 0.2s;
}
.banner-prev {
    left: 10px;
}
.banner-next {
    right: 10px;
}
.banner-prev:hover,
.banner-next:hover {
    background-color: rgba(0, 0, 0, 0.35);
}
/* 分页条放在 Swiper 外面，需要自己定位 */
.banner-pagination {
    position: absolute;
    left: 0;
    bottom: 12px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
}
.banner-pagination :deep(.swiper-pagination-bullet) {
    width: 20px;
    height: 3px;
    border-radius: 2px;
    background-color: #b3b3b3;
    opacity: 0.6;
    margin: 0;
}
.banner-pagination :deep(.swiper-pagination-bullet-active) {
    background-color: var(--theme-color);
    opacity: 1;
}
/* 推荐歌单 */
.swiper-box {
    margin-top: 10px;
}
.recommend-box h4 {
    font-size: 17px;
    font-weight: 600;
    color: #333;
    margin-bottom: 16px;
}
.card-list {
    display: grid;
    /* 5 列等分，随容器宽度自适应缩放 */
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 20px 16px;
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
    transition: transform 0.2s;
}
.card-item:hover img {
    transform: translateY(-4px);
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
/* 最新音乐 */
.new-music-box {
    margin-top: 40px;
}
.new-music-box h4 {
    font-size: 17px;
    font-weight: 600;
    color: #333;
    margin-bottom: 16px;
}
.music-list {
    display: grid;
    /* 先排满一列 5 个，再排第二列 */
    grid-auto-flow: column;
    grid-template-rows: repeat(5, auto);
    gap: 24px 64px;
    max-width: 1060px;
}
.music-item {
    display: flex;
    align-items: center;
    gap: 16px;
    cursor: pointer;
}
.music-item:hover .song-name {
    color: var(--theme-color);
}
.music-item .index {
    width: 24px;
    flex-shrink: 0;
    font-size: 14px;
    color: #999;
}
.music-item .cover {
    position: relative;
    width: 60px;
    height: 60px;
    flex-shrink: 0;
    border-radius: 4px;
    overflow: hidden;
}
.music-item .cover img {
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
    font-size: 18px;
    color: rgba(255, 255, 255, 0.9);
    background-color: rgba(0, 0, 0, 0.3);
    transition:
        background-color 0.2s,
        color 0.2s;
}
.music-item:hover .play-btn {
    color: #fff;
    background-color: rgba(0, 0, 0, 0.45);
}
.music-info {
    min-width: 0;
}
.song-name {
    font-size: 16px;
    color: #333;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.2s;
}
.singer {
    margin-top: 6px;
    font-size: 13px;
    color: #999;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
</style>
