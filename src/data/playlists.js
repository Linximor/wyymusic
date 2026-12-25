import coverImg from '@/assets/image/OIP-C.webp'

// 歌单标题（带分类）
const titles = [
    { title: '梦幻钢琴：独立女性的治愈乐曲', category: '轻音乐' },
    { title: '倾听自然 - 海之遐想', category: '轻音乐' },
    { title: '华语经典｜不容错过的神仙Live现场', category: '流行' },
    { title: '一日海语上新｜春日听得懂的音乐', category: '流行' },
    { title: '华语经典｜那些属于我们青春的歌', category: '流行' },
    { title: '轻音乐｜安静午后的温柔时光', category: '轻音乐' },
    { title: '民谣故事｜唱给远方的你', category: '民谣' },
    { title: '电子氛围｜夜晚城市的霓虹', category: '电子' },
    { title: '复古爵士｜老唱片里的浪漫', category: '说唱' },
    { title: '纯音乐｜写作业时的bgm', category: '轻音乐' },
    { title: '秋日逃离 | 藏在街头的 Lo-fi 咖啡馆', category: '说唱' },
    { title: '扩元日元语潮流神曲 点开就停不下来', category: '电子' },
    { title: '欧美R&B | 随节奏缓缓沦陷旋律', category: '流行' },
    { title: '纯治愈音乐（含文字和灵感手抄）', category: '轻音乐' },
    { title: '【ヨルシカ】高三时光有你陪伴的夏天', category: '流行' },
    { title: '「夜店」顶级酒吧电音蹦迪曲', category: '电子' },
    { title: 'KPOP宝藏节奏合集｜洗澡/跑步/学习', category: '流行' },
    { title: '轻音乐/我生命里那磅礴的绿 终成一片海', category: '轻音乐' },
    { title: '江湖 | 味的风，这就是江湖啊', category: '民谣' },
    { title: '高燃向Funk打游戏专用曲【精选', category: '电子' },
    { title: '好心情营业中，循环轻快的小甜歌', category: '流行' },
    { title: '世纪初恋金曲！千禧年的风吹过耳边', category: '流行' },
    { title: '纸醉金迷（嘶嘶嘶，请再次钟爱', category: '电子' },
    { title: 'KPOP 感受扑面而来的少女气息', category: '流行' },
    { title: '日系R&B 温柔嗓味 | 宇多田光', category: '流行' },
    { title: '摇滚现场 | 撕开嗓子的青春', category: '摇滚' },
    { title: '华语摇滚｜永不熄灭的火', category: '摇滚' },
]

const authors = [
    '卖辣椒买黑胶',
    '云村小分队',
    '阿澈不熬夜',
    '耳机里的海',
    '村里有个音乐人',
    '午后三点半',
]

// 分类对应的标签
const tagsByCategory = {
    说唱: '说唱/放松/下午茶',
    流行: '流行/治愈',
    摇滚: '摇滚/热血',
    轻音乐: '轻音乐/学习/助眠',
    民谣: '民谣/旅行',
    电子: '电子/夜晚',
}

// 分类对应的简介
const descByCategory = {
    说唱: '粉色的特调，粗粝的黑胶 爵士说唱的浓度，恰在于这种反差 一半街头烟火，一半咖啡慵懒 适合独自散步、发呆、看落叶的午后 秋风落叶，音符微醺',
    流行: '那些被循环过无数遍的副歌，藏着某个夏天的心事。旋律一起，回忆就自动对上了画面，适合在通勤路上或者睡前戴上耳机。',
    摇滚: '把音量推到最大，让失真吉他和鼓点把情绪全部掀翻。适合加班后的深夜、长途自驾，以及任何需要一点不甘心的时刻。',
    轻音乐: '安静一点，再安静一点。把音量调到刚好遮住窗外的车流声，让这几首曲子陪你度过一个不被打扰的下午。',
    民谣: '故事都写在和弦里，城市、车站和远方的名字。适合一个人旅行、坐绿皮火车，或者只是看着窗外发呆的黄昏。',
    电子: '低频推进，灯光明灭。把房间交还给节拍，适合深夜写代码、开车兜风，以及任何想让自己漂浮起来的时刻。',
}

// 总数：每页 50 条，共 14 页
export const total = 700

// 全部歌单数据
export const playlists = Array.from({ length: total }, (_, index) => {
    const id = index + 1
    const { title, category } = titles[index % titles.length]
    return {
        id,
        title,
        category,
        cover: coverImg,
        author: authors[index % authors.length],
        createTime: `2026-${String((index % 12) + 1).padStart(2, '0')}-${String((index % 27) + 1).padStart(2, '0')}`,
        tags: tagsByCategory[category],
        desc: descByCategory[category],
    }
})

// 按分类的歌曲池
const songPools = {
    说唱: [
        {
            name: 'Forever Yours',
            singer: 'Hidetaka Takayama/Stacy Epps',
            album: 'In Ya Mellow Tone Official Bootleg Vol.3',
            duration: '03:59',
        },
        {
            name: 'Realize feat Sam Ock',
            singer: 'Acro Jazz Laboratories',
            album: 'acro jazz one',
            duration: '04:07',
        },
        {
            name: 'Jenny feat. Daichi Diez & Shaira',
            singer: 'Daichi Diez/Robert de Boron',
            album: 'nostalgia',
            duration: '04:51',
        },
        {
            name: 'Luv(sic) pt.3',
            singer: 'Nujabes/Shing02',
            album: 'Luv(sic) Hexalogy',
            duration: '04:44',
        },
        { name: 'Feather', singer: 'Nujabes/Cise Starr', album: 'Modal Soul', duration: '03:14' },
        { name: '夜航', singer: 'C-Block', album: '以下范上', duration: '04:22' },
    ],
    流行: [
        { name: '成全', singer: '江辰', album: '成全', duration: '04:02' },
        { name: '我不难过', singer: '李荣浩', album: '模特', duration: '04:36' },
        { name: '冬天又来啦', singer: '罗言', album: '冬天又来啦', duration: '03:28' },
        { name: '心动一半', singer: 'Gareth.T', album: 'to be honest', duration: '03:41' },
        { name: '晴天', singer: '周杰伦', album: '叶惠美', duration: '04:29' },
        { name: '过潮期', singer: 'Top Barry/小宇 宋念宇', album: '过潮期', duration: '03:55' },
    ],
    摇滚: [
        { name: '倔强', singer: '五月天', album: '神的孩子都在跳舞', duration: '04:21' },
        { name: '光辉岁月', singer: 'Beyond', album: '命运派对', duration: '05:16' },
        { name: '蓝莲花', singer: '许巍', album: '时光·漫步', duration: '04:30' },
        { name: '无地自容', singer: '黑豹乐队', album: '黑豹', duration: '05:20' },
        { name: '春天里', singer: '汪峰', album: '信仰在空中飘扬', duration: '05:24' },
        { name: '追梦赤子心', singer: 'GALA', album: '追梦痴子心', duration: '04:20' },
    ],
    轻音乐: [
        { name: 'River Flows in You', singer: 'Yiruma', album: 'First Love', duration: '03:38' },
        { name: 'Kiss The Rain', singer: 'Yiruma', album: 'From The Yellow Room', duration: '04:03' },
        { name: '雨的印记', singer: '李闰珉', album: '情书', duration: '04:02' },
        { name: 'Canon in D', singer: 'Johann Pachelbel', album: 'Classical Study', duration: '03:31' },
        { name: '菊次郎的夏天', singer: '久石让', album: '菊次郎的夏天', duration: '04:00' },
        { name: 'Nuvole Bianche', singer: 'Ludovico Einaudi', album: 'Una Mattina', duration: '05:57' },
    ],
    民谣: [
        { name: '成都', singer: '赵雷', album: '无法长大', duration: '05:28' },
        { name: '平凡之路', singer: '朴树', album: '猎户星座', duration: '05:02' },
        { name: '安河桥', singer: '宋冬野', album: '安河桥北', duration: '04:34' },
        { name: '南山南', singer: '马頔', album: '孤岛', duration: '04:20' },
        { name: '董小姐', singer: '宋冬野', album: '安河桥北', duration: '03:47' },
        { name: '理想三旬', singer: '陈鸿宇', album: '浓烟下的诗歌电台', duration: '04:44' },
    ],
    电子: [
        { name: 'Faded', singer: 'Alan Walker', album: 'Different World', duration: '03:32' },
        { name: 'Wake Me Up', singer: 'Avicii', album: 'True', duration: '04:07' },
        { name: 'Closer', singer: 'The Chainsmokers/Halsey', album: 'Collage', duration: '04:04' },
        { name: 'Strobe', singer: 'deadmau5', album: 'For Lack of a Better Name', duration: '10:37' },
        {
            name: 'Midnight City',
            singer: 'M83',
            album: "Hurry Up, We're Dreaming",
            duration: '04:03',
        },
        {
            name: 'Sunset Lover',
            singer: 'Petit Biscuit',
            album: 'Presence',
            duration: '03:58',
        },
    ],
}

// 根据 id 获取歌单详情（歌曲列表按歌单分类取）
export function getPlaylist(id) {
    const playlist = playlists.find((item) => item.id === Number(id)) || playlists[0]
    const pool = songPools[playlist.category] || songPools.流行
    const offset = (playlist.id - 1) % pool.length
    const songs = [...pool.slice(offset), ...pool.slice(0, offset)].map((song, index) => ({
        id: index + 1,
        ...song,
        cover: coverImg,
    }))
    return { ...playlist, songs }
}
