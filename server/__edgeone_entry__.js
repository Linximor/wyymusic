// EdgeOne Makers 云函数入口：将 NeteaseCloudMusicApi 挂载到 /api 下
import express from 'express'
import fileUpload from 'express-fileupload'
import decode from 'safe-decode-uri-component'
import request from './util/request.js'
import { cookieToJson } from './util/index.js'
import m0 from './module/yunbei_today.js'
import m1 from './module/yunbei_task_finish.js'
import m2 from './module/yunbei_tasks_todo.js'
import m3 from './module/yunbei_tasks.js'
import m4 from './module/yunbei_sign.js'
import m5 from './module/yunbei_receipt.js'
import m6 from './module/yunbei_rcmd_song_history.js'
import m7 from './module/yunbei_rcmd_song.js'
import m8 from './module/yunbei_info.js'
import m9 from './module/yunbei_expense.js'
import m10 from './module/yunbei.js'
import m11 from './module/weblog.js'
import m12 from './module/vip_timemachine.js'
import m13 from './module/vip_tasks.js'
import m14 from './module/vip_info.js'
import m15 from './module/vip_growthpoint_get.js'
import m16 from './module/vip_growthpoint_details.js'
import m17 from './module/vip_growthpoint.js'
import m18 from './module/video_url.js'
import m19 from './module/video_timeline_recommend.js'
import m20 from './module/video_timeline_all.js'
import m21 from './module/video_sub.js'
import m22 from './module/video_group_list.js'
import m23 from './module/video_group.js'
import m24 from './module/video_detail_info.js'
import m25 from './module/video_detail.js'
import m26 from './module/video_category_list.js'
import m27 from './module/user_update.js'
import m28 from './module/user_subcount.js'
import m29 from './module/user_replacephone.js'
import m30 from './module/user_record.js'
import m31 from './module/user_playlist.js'
import m32 from './module/user_level.js'
import m33 from './module/user_follows.js'
import m34 from './module/user_followeds.js'
import m35 from './module/user_event.js'
import m36 from './module/user_dj.js'
import m37 from './module/user_detail.js'
import m38 from './module/user_comment_history.js'
import m39 from './module/user_cloud_detail.js'
import m40 from './module/user_cloud_del.js'
import m41 from './module/user_cloud.js'
import m42 from './module/user_bindingcellphone.js'
import m43 from './module/user_binding.js'
import m44 from './module/user_audio.js'
import m45 from './module/user_account.js'
import m46 from './module/top_song.js'
import m47 from './module/top_playlist_highquality.js'
import m48 from './module/top_playlist.js'
import m49 from './module/top_mv.js'
import m50 from './module/top_list.js'
import m51 from './module/top_artists.js'
import m52 from './module/top_album.js'
import m53 from './module/toplist_detail.js'
import m54 from './module/toplist_artist.js'
import m55 from './module/toplist.js'
import m56 from './module/topic_sublist.js'
import m57 from './module/topic_detail_event_hot.js'
import m58 from './module/topic_detail.js'
import m59 from './module/style_song.js'
import m60 from './module/style_preference.js'
import m61 from './module/style_playlist.js'
import m62 from './module/style_list.js'
import m63 from './module/style_detail.js'
import m64 from './module/style_artist.js'
import m65 from './module/style_album.js'
import m66 from './module/song_wiki_summary.js'
import m67 from './module/song_url_v1.js'
import m68 from './module/song_url.js'
import m69 from './module/song_purchased.js'
import m70 from './module/song_order_update.js'
import m71 from './module/song_download_url.js'
import m72 from './module/song_detail.js'
import m73 from './module/simi_user.js'
import m74 from './module/simi_song.js'
import m75 from './module/simi_playlist.js'
import m76 from './module/simi_mv.js'
import m77 from './module/simi_artist.js'
import m78 from './module/sign_happy_info.js'
import m79 from './module/signin_progress.js'
import m80 from './module/sheet_preview.js'
import m81 from './module/sheet_list.js'
import m82 from './module/share_resource.js'
import m83 from './module/setting.js'
import m84 from './module/send_text.js'
import m85 from './module/send_song.js'
import m86 from './module/send_playlist.js'
import m87 from './module/send_album.js'
import m88 from './module/search_suggest.js'
import m89 from './module/search_multimatch.js'
import m90 from './module/search_hot_detail.js'
import m91 from './module/search_hot.js'
import m92 from './module/search_default.js'
import m93 from './module/search.js'
import m94 from './module/scrobble.js'
import m95 from './module/resource_like.js'
import m96 from './module/related_playlist.js'
import m97 from './module/related_allvideo.js'
import m98 from './module/register_cellphone.js'
import m99 from './module/register_anonimous.js'
import m100 from './module/record_recent_voice.js'
import m101 from './module/record_recent_video.js'
import m102 from './module/record_recent_song.js'
import m103 from './module/record_recent_playlist.js'
import m104 from './module/record_recent_dj.js'
import m105 from './module/record_recent_album.js'
import m106 from './module/recommend_songs.js'
import m107 from './module/recommend_resource.js'
import m108 from './module/rebind.js'
import m109 from './module/program_recommend.js'
import m110 from './module/pl_count.js'
import m111 from './module/playmode_intelligence_list.js'
import m112 from './module/playlist_video_recent.js'
import m113 from './module/playlist_update_playcount.js'
import m114 from './module/playlist_update.js'
import m115 from './module/playlist_track_delete.js'
import m116 from './module/playlist_track_all.js'
import m117 from './module/playlist_track_add.js'
import m118 from './module/playlist_tracks.js'
import m119 from './module/playlist_tags_update.js'
import m120 from './module/playlist_subscribers.js'
import m121 from './module/playlist_subscribe.js'
import m122 from './module/playlist_privacy.js'
import m123 from './module/playlist_order_update.js'
import m124 from './module/playlist_name_update.js'
import m125 from './module/playlist_mylike.js'
import m126 from './module/playlist_hot.js'
import m127 from './module/playlist_highquality_tags.js'
import m128 from './module/playlist_detail_dynamic.js'
import m129 from './module/playlist_detail.js'
import m130 from './module/playlist_desc_update.js'
import m131 from './module/playlist_delete.js'
import m132 from './module/playlist_create.js'
import m133 from './module/playlist_cover_update.js'
import m134 from './module/playlist_catlist.js'
import m135 from './module/personal_fm.js'
import m136 from './module/personalized_privatecontent_list.js'
import m137 from './module/personalized_privatecontent.js'
import m138 from './module/personalized_newsong.js'
import m139 from './module/personalized_mv.js'
import m140 from './module/personalized_djprogram.js'
import m141 from './module/personalized.js'
import m142 from './module/nickname_check.js'
import m143 from './module/mv_url.js'
import m144 from './module/mv_sublist.js'
import m145 from './module/mv_sub.js'
import m146 from './module/mv_first.js'
import m147 from './module/mv_exclusive_rcmd.js'
import m148 from './module/mv_detail_info.js'
import m149 from './module/mv_detail.js'
import m150 from './module/mv_all.js'
import m151 from './module/musician_tasks_new.js'
import m152 from './module/musician_tasks.js'
import m153 from './module/musician_sign.js'
import m154 from './module/musician_play_trend.js'
import m155 from './module/musician_data_overview.js'
import m156 from './module/musician_cloudbean_obtain.js'
import m157 from './module/musician_cloudbean.js'
import m158 from './module/msg_recentcontact.js'
import m159 from './module/msg_private_history.js'
import m160 from './module/msg_private.js'
import m161 from './module/msg_notices.js'
import m162 from './module/msg_forwards.js'
import m163 from './module/msg_comments.js'
import m164 from './module/mlog_url.js'
import m165 from './module/mlog_to_video.js'
import m166 from './module/mlog_music_rcmd.js'
import m167 from './module/lyric_new.js'
import m168 from './module/lyric.js'
import m169 from './module/logout.js'
import m170 from './module/login_status.js'
import m171 from './module/login_refresh.js'
import m172 from './module/login_qr_key.js'
import m173 from './module/login_qr_create.js'
import m174 from './module/login_qr_check.js'
import m175 from './module/login_cellphone.js'
import m176 from './module/login.js'
import m177 from './module/listentogether_sync_playlist_get.js'
import m178 from './module/listentogether_sync_list_command.js'
import m179 from './module/listentogether_status.js'
import m180 from './module/listentogether_room_create.js'
import m181 from './module/listentogether_room_check.js'
import m182 from './module/listentogether_play_command.js'
import m183 from './module/listentogether_heatbeat.js'
import m184 from './module/listentogether_end.js'
import m185 from './module/likelist.js'
import m186 from './module/like.js'
import m187 from './module/inner_version.js'
import m188 from './module/hug_comment.js'
import m189 from './module/hot_topic.js'
import m190 from './module/homepage_dragon_ball.js'
import m191 from './module/homepage_block_page.js'
import m192 from './module/history_recommend_songs_detail.js'
import m193 from './module/history_recommend_songs.js'
import m194 from './module/follow.js'
import m195 from './module/fm_trash.js'
import m196 from './module/event_forward.js'
import m197 from './module/event_del.js'
import m198 from './module/event.js'
import m199 from './module/dj_toplist_popular.js'
import m200 from './module/dj_toplist_pay.js'
import m201 from './module/dj_toplist_newcomer.js'
import m202 from './module/dj_toplist_hours.js'
import m203 from './module/dj_toplist.js'
import m204 from './module/dj_today_perfered.js'
import m205 from './module/dj_subscriber.js'
import m206 from './module/dj_sublist.js'
import m207 from './module/dj_sub.js'
import m208 from './module/dj_recommend_type.js'
import m209 from './module/dj_recommend.js'
import m210 from './module/dj_radio_hot.js'
import m211 from './module/dj_program_toplist_hours.js'
import m212 from './module/dj_program_toplist.js'
import m213 from './module/dj_program_detail.js'
import m214 from './module/dj_program.js'
import m215 from './module/dj_personalize_recommend.js'
import m216 from './module/dj_paygift.js'
import m217 from './module/dj_hot.js'
import m218 from './module/dj_detail.js'
import m219 from './module/dj_catelist.js'
import m220 from './module/dj_category_recommend.js'
import m221 from './module/dj_category_excludehot.js'
import m222 from './module/dj_banner.js'
import m223 from './module/digitalAlbum_sales.js'
import m224 from './module/digitalAlbum_purchased.js'
import m225 from './module/digitalAlbum_ordering.js'
import m226 from './module/digitalAlbum_detail.js'
import m227 from './module/daily_signin.js'
import m228 from './module/countries_code_list.js'
import m229 from './module/comment_video.js'
import m230 from './module/comment_playlist.js'
import m231 from './module/comment_new.js'
import m232 from './module/comment_mv.js'
import m233 from './module/comment_music.js'
import m234 from './module/comment_like.js'
import m235 from './module/comment_hug_list.js'
import m236 from './module/comment_hot.js'
import m237 from './module/comment_floor.js'
import m238 from './module/comment_event.js'
import m239 from './module/comment_dj.js'
import m240 from './module/comment_album.js'
import m241 from './module/comment.js'
import m242 from './module/cloud_match.js'
import m243 from './module/cloudsearch.js'
import m244 from './module/cloud.js'
import m245 from './module/check_music.js'
import m246 from './module/cellphone_existence_check.js'
import m247 from './module/captcha_verify.js'
import m248 from './module/captcha_sent.js'
import m249 from './module/calendar.js'
import m250 from './module/batch.js'
import m251 from './module/banner.js'
import m252 from './module/avatar_upload.js'
import m253 from './module/audio_match.js'
import m254 from './module/artist_video.js'
import m255 from './module/artist_top_song.js'
import m256 from './module/artist_sublist.js'
import m257 from './module/artist_sub.js'
import m258 from './module/artist_songs.js'
import m259 from './module/artist_new_song.js'
import m260 from './module/artist_new_mv.js'
import m261 from './module/artist_mv.js'
import m262 from './module/artist_list.js'
import m263 from './module/artist_follow_count.js'
import m264 from './module/artist_fans.js'
import m265 from './module/artist_detail.js'
import m266 from './module/artist_desc.js'
import m267 from './module/artist_album.js'
import m268 from './module/artists.js'
import m269 from './module/album_sublist.js'
import m270 from './module/album_sub.js'
import m271 from './module/album_songsaleboard.js'
import m272 from './module/album_newest.js'
import m273 from './module/album_new.js'
import m274 from './module/album_list_style.js'
import m275 from './module/album_list.js'
import m276 from './module/album_detail_dynamic.js'
import m277 from './module/album_detail.js'
import m278 from './module/album.js'
import m279 from './module/activate_init_profile.js'

const moduleDefinitions = [
  { route: "/yunbei/today", module: m0 },
  { route: "/yunbei/task/finish", module: m1 },
  { route: "/yunbei/tasks/todo", module: m2 },
  { route: "/yunbei/tasks", module: m3 },
  { route: "/yunbei/sign", module: m4 },
  { route: "/yunbei/receipt", module: m5 },
  { route: "/yunbei/rcmd/song/history", module: m6 },
  { route: "/yunbei/rcmd/song", module: m7 },
  { route: "/yunbei/info", module: m8 },
  { route: "/yunbei/expense", module: m9 },
  { route: "/yunbei", module: m10 },
  { route: "/weblog", module: m11 },
  { route: "/vip/timemachine", module: m12 },
  { route: "/vip/tasks", module: m13 },
  { route: "/vip/info", module: m14 },
  { route: "/vip/growthpoint/get", module: m15 },
  { route: "/vip/growthpoint/details", module: m16 },
  { route: "/vip/growthpoint", module: m17 },
  { route: "/video/url", module: m18 },
  { route: "/video/timeline/recommend", module: m19 },
  { route: "/video/timeline/all", module: m20 },
  { route: "/video/sub", module: m21 },
  { route: "/video/group/list", module: m22 },
  { route: "/video/group", module: m23 },
  { route: "/video/detail/info", module: m24 },
  { route: "/video/detail", module: m25 },
  { route: "/video/category/list", module: m26 },
  { route: "/user/update", module: m27 },
  { route: "/user/subcount", module: m28 },
  { route: "/user/replacephone", module: m29 },
  { route: "/user/record", module: m30 },
  { route: "/user/playlist", module: m31 },
  { route: "/user/level", module: m32 },
  { route: "/user/follows", module: m33 },
  { route: "/user/followeds", module: m34 },
  { route: "/user/event", module: m35 },
  { route: "/user/dj", module: m36 },
  { route: "/user/detail", module: m37 },
  { route: "/user/comment/history", module: m38 },
  { route: "/user/cloud/detail", module: m39 },
  { route: "/user/cloud/del", module: m40 },
  { route: "/user/cloud", module: m41 },
  { route: "/user/bindingcellphone", module: m42 },
  { route: "/user/binding", module: m43 },
  { route: "/user/audio", module: m44 },
  { route: "/user/account", module: m45 },
  { route: "/top/song", module: m46 },
  { route: "/top/playlist/highquality", module: m47 },
  { route: "/top/playlist", module: m48 },
  { route: "/top/mv", module: m49 },
  { route: "/top/list", module: m50 },
  { route: "/top/artists", module: m51 },
  { route: "/top/album", module: m52 },
  { route: "/toplist/detail", module: m53 },
  { route: "/toplist/artist", module: m54 },
  { route: "/toplist", module: m55 },
  { route: "/topic/sublist", module: m56 },
  { route: "/topic/detail/event/hot", module: m57 },
  { route: "/topic/detail", module: m58 },
  { route: "/style/song", module: m59 },
  { route: "/style/preference", module: m60 },
  { route: "/style/playlist", module: m61 },
  { route: "/style/list", module: m62 },
  { route: "/style/detail", module: m63 },
  { route: "/style/artist", module: m64 },
  { route: "/style/album", module: m65 },
  { route: "/song/wiki/summary", module: m66 },
  { route: "/song/url/v1", module: m67 },
  { route: "/song/url", module: m68 },
  { route: "/song/purchased", module: m69 },
  { route: "/song/order/update", module: m70 },
  { route: "/song/download/url", module: m71 },
  { route: "/song/detail", module: m72 },
  { route: "/simi/user", module: m73 },
  { route: "/simi/song", module: m74 },
  { route: "/simi/playlist", module: m75 },
  { route: "/simi/mv", module: m76 },
  { route: "/simi/artist", module: m77 },
  { route: "/sign/happy/info", module: m78 },
  { route: "/signin/progress", module: m79 },
  { route: "/sheet/preview", module: m80 },
  { route: "/sheet/list", module: m81 },
  { route: "/share/resource", module: m82 },
  { route: "/setting", module: m83 },
  { route: "/send/text", module: m84 },
  { route: "/send/song", module: m85 },
  { route: "/send/playlist", module: m86 },
  { route: "/send/album", module: m87 },
  { route: "/search/suggest", module: m88 },
  { route: "/search/multimatch", module: m89 },
  { route: "/search/hot/detail", module: m90 },
  { route: "/search/hot", module: m91 },
  { route: "/search/default", module: m92 },
  { route: "/search", module: m93 },
  { route: "/scrobble", module: m94 },
  { route: "/resource/like", module: m95 },
  { route: "/related/playlist", module: m96 },
  { route: "/related/allvideo", module: m97 },
  { route: "/register/cellphone", module: m98 },
  { route: "/register/anonimous", module: m99 },
  { route: "/record/recent/voice", module: m100 },
  { route: "/record/recent/video", module: m101 },
  { route: "/record/recent/song", module: m102 },
  { route: "/record/recent/playlist", module: m103 },
  { route: "/record/recent/dj", module: m104 },
  { route: "/record/recent/album", module: m105 },
  { route: "/recommend/songs", module: m106 },
  { route: "/recommend/resource", module: m107 },
  { route: "/rebind", module: m108 },
  { route: "/program/recommend", module: m109 },
  { route: "/pl/count", module: m110 },
  { route: "/playmode/intelligence/list", module: m111 },
  { route: "/playlist/video/recent", module: m112 },
  { route: "/playlist/update/playcount", module: m113 },
  { route: "/playlist/update", module: m114 },
  { route: "/playlist/track/delete", module: m115 },
  { route: "/playlist/track/all", module: m116 },
  { route: "/playlist/track/add", module: m117 },
  { route: "/playlist/tracks", module: m118 },
  { route: "/playlist/tags/update", module: m119 },
  { route: "/playlist/subscribers", module: m120 },
  { route: "/playlist/subscribe", module: m121 },
  { route: "/playlist/privacy", module: m122 },
  { route: "/playlist/order/update", module: m123 },
  { route: "/playlist/name/update", module: m124 },
  { route: "/playlist/mylike", module: m125 },
  { route: "/playlist/hot", module: m126 },
  { route: "/playlist/highquality/tags", module: m127 },
  { route: "/playlist/detail/dynamic", module: m128 },
  { route: "/playlist/detail", module: m129 },
  { route: "/playlist/desc/update", module: m130 },
  { route: "/playlist/delete", module: m131 },
  { route: "/playlist/create", module: m132 },
  { route: "/playlist/cover/update", module: m133 },
  { route: "/playlist/catlist", module: m134 },
  { route: "/personal_fm", module: m135 },
  { route: "/personalized/privatecontent/list", module: m136 },
  { route: "/personalized/privatecontent", module: m137 },
  { route: "/personalized/newsong", module: m138 },
  { route: "/personalized/mv", module: m139 },
  { route: "/personalized/djprogram", module: m140 },
  { route: "/personalized", module: m141 },
  { route: "/nickname/check", module: m142 },
  { route: "/mv/url", module: m143 },
  { route: "/mv/sublist", module: m144 },
  { route: "/mv/sub", module: m145 },
  { route: "/mv/first", module: m146 },
  { route: "/mv/exclusive/rcmd", module: m147 },
  { route: "/mv/detail/info", module: m148 },
  { route: "/mv/detail", module: m149 },
  { route: "/mv/all", module: m150 },
  { route: "/musician/tasks/new", module: m151 },
  { route: "/musician/tasks", module: m152 },
  { route: "/musician/sign", module: m153 },
  { route: "/musician/play/trend", module: m154 },
  { route: "/musician/data/overview", module: m155 },
  { route: "/musician/cloudbean/obtain", module: m156 },
  { route: "/musician/cloudbean", module: m157 },
  { route: "/msg/recentcontact", module: m158 },
  { route: "/msg/private/history", module: m159 },
  { route: "/msg/private", module: m160 },
  { route: "/msg/notices", module: m161 },
  { route: "/msg/forwards", module: m162 },
  { route: "/msg/comments", module: m163 },
  { route: "/mlog/url", module: m164 },
  { route: "/mlog/to/video", module: m165 },
  { route: "/mlog/music/rcmd", module: m166 },
  { route: "/lyric/new", module: m167 },
  { route: "/lyric", module: m168 },
  { route: "/logout", module: m169 },
  { route: "/login/status", module: m170 },
  { route: "/login/refresh", module: m171 },
  { route: "/login/qr/key", module: m172 },
  { route: "/login/qr/create", module: m173 },
  { route: "/login/qr/check", module: m174 },
  { route: "/login/cellphone", module: m175 },
  { route: "/login", module: m176 },
  { route: "/listentogether/sync/playlist/get", module: m177 },
  { route: "/listentogether/sync/list/command", module: m178 },
  { route: "/listentogether/status", module: m179 },
  { route: "/listentogether/room/create", module: m180 },
  { route: "/listentogether/room/check", module: m181 },
  { route: "/listentogether/play/command", module: m182 },
  { route: "/listentogether/heatbeat", module: m183 },
  { route: "/listentogether/end", module: m184 },
  { route: "/likelist", module: m185 },
  { route: "/like", module: m186 },
  { route: "/inner/version", module: m187 },
  { route: "/hug/comment", module: m188 },
  { route: "/hot/topic", module: m189 },
  { route: "/homepage/dragon/ball", module: m190 },
  { route: "/homepage/block/page", module: m191 },
  { route: "/history/recommend/songs/detail", module: m192 },
  { route: "/history/recommend/songs", module: m193 },
  { route: "/follow", module: m194 },
  { route: "/fm_trash", module: m195 },
  { route: "/event/forward", module: m196 },
  { route: "/event/del", module: m197 },
  { route: "/event", module: m198 },
  { route: "/dj/toplist/popular", module: m199 },
  { route: "/dj/toplist/pay", module: m200 },
  { route: "/dj/toplist/newcomer", module: m201 },
  { route: "/dj/toplist/hours", module: m202 },
  { route: "/dj/toplist", module: m203 },
  { route: "/dj/today/perfered", module: m204 },
  { route: "/dj/subscriber", module: m205 },
  { route: "/dj/sublist", module: m206 },
  { route: "/dj/sub", module: m207 },
  { route: "/dj/recommend/type", module: m208 },
  { route: "/dj/recommend", module: m209 },
  { route: "/dj/radio/hot", module: m210 },
  { route: "/dj/program/toplist/hours", module: m211 },
  { route: "/dj/program/toplist", module: m212 },
  { route: "/dj/program/detail", module: m213 },
  { route: "/dj/program", module: m214 },
  { route: "/dj/personalize/recommend", module: m215 },
  { route: "/dj/paygift", module: m216 },
  { route: "/dj/hot", module: m217 },
  { route: "/dj/detail", module: m218 },
  { route: "/dj/catelist", module: m219 },
  { route: "/dj/category/recommend", module: m220 },
  { route: "/dj/category/excludehot", module: m221 },
  { route: "/dj/banner", module: m222 },
  { route: "/digitalAlbum/sales", module: m223 },
  { route: "/digitalAlbum/purchased", module: m224 },
  { route: "/digitalAlbum/ordering", module: m225 },
  { route: "/digitalAlbum/detail", module: m226 },
  { route: "/daily_signin", module: m227 },
  { route: "/countries/code/list", module: m228 },
  { route: "/comment/video", module: m229 },
  { route: "/comment/playlist", module: m230 },
  { route: "/comment/new", module: m231 },
  { route: "/comment/mv", module: m232 },
  { route: "/comment/music", module: m233 },
  { route: "/comment/like", module: m234 },
  { route: "/comment/hug/list", module: m235 },
  { route: "/comment/hot", module: m236 },
  { route: "/comment/floor", module: m237 },
  { route: "/comment/event", module: m238 },
  { route: "/comment/dj", module: m239 },
  { route: "/comment/album", module: m240 },
  { route: "/comment", module: m241 },
  { route: "/cloud/match", module: m242 },
  { route: "/cloudsearch", module: m243 },
  { route: "/cloud", module: m244 },
  { route: "/check/music", module: m245 },
  { route: "/cellphone/existence/check", module: m246 },
  { route: "/captcha/verify", module: m247 },
  { route: "/captcha/sent", module: m248 },
  { route: "/calendar", module: m249 },
  { route: "/batch", module: m250 },
  { route: "/banner", module: m251 },
  { route: "/avatar/upload", module: m252 },
  { route: "/audio/match", module: m253 },
  { route: "/artist/video", module: m254 },
  { route: "/artist/top/song", module: m255 },
  { route: "/artist/sublist", module: m256 },
  { route: "/artist/sub", module: m257 },
  { route: "/artist/songs", module: m258 },
  { route: "/artist/new/song", module: m259 },
  { route: "/artist/new/mv", module: m260 },
  { route: "/artist/mv", module: m261 },
  { route: "/artist/list", module: m262 },
  { route: "/artist/follow/count", module: m263 },
  { route: "/artist/fans", module: m264 },
  { route: "/artist/detail", module: m265 },
  { route: "/artist/desc", module: m266 },
  { route: "/artist/album", module: m267 },
  { route: "/artists", module: m268 },
  { route: "/album/sublist", module: m269 },
  { route: "/album/sub", module: m270 },
  { route: "/album/songsaleboard", module: m271 },
  { route: "/album/newest", module: m272 },
  { route: "/album/new", module: m273 },
  { route: "/album/list/style", module: m274 },
  { route: "/album/list", module: m275 },
  { route: "/album/detail/dynamic", module: m276 },
  { route: "/album/detail", module: m277 },
  { route: "/album", module: m278 },
  { route: "/activate/init/profile", module: m279 },
]

const app = express()
app.set('trust proxy', true)

// 前端线上通过 /api 前缀访问云函数，这里去掉前缀，使路由与本地后端保持一致
app.use((req, res, next) => {
  if (req.url === '/api' || req.url.startsWith('/api/') || req.url.startsWith('/api?')) {
    req.url = req.url.slice(4) || '/'
  }
  next()
})

// CORS & Preflight request
app.use((req, res, next) => {
  if (req.path !== '/' && !req.path.includes('.')) {
    res.set({
      'Access-Control-Allow-Credentials': true,
      'Access-Control-Allow-Origin': req.headers.origin || '*',
      'Access-Control-Allow-Headers': 'X-Requested-With,Content-Type',
      'Access-Control-Allow-Methods': 'PUT,POST,GET,DELETE,OPTIONS',
      'Content-Type': 'application/json; charset=utf-8',
    })
  }
  req.method === 'OPTIONS' ? res.status(204).end() : next()
})

// Cookie Parser
app.use((req, _, next) => {
  req.cookies = {}
  ;(req.headers.cookie || '').split(/;\s+|(?<!\s)\s+$/g).forEach((pair) => {
    let crack = pair.indexOf('=')
    if (crack < 1 || crack == pair.length - 1) return
    req.cookies[decode(pair.slice(0, crack)).trim()] = decode(pair.slice(crack + 1)).trim()
  })
  next()
})

// Body Parser and File Upload
app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(fileUpload())

// 注册所有后端接口路由
for (const moduleDef of moduleDefinitions) {
  app.use(moduleDef.route, async (req, res) => {
    ;[req.query, req.body].forEach((item) => {
      if (typeof item.cookie === 'string') {
        item.cookie = cookieToJson(decode(item.cookie))
      }
    })

    let query = Object.assign({}, { cookie: req.cookies }, req.query, req.body, req.files)

    try {
      const moduleResponse = await moduleDef.module(query, (...params) => {
        const obj = [...params]
        let ip = req.ip || ''
        if (ip.substr(0, 7) == '::ffff:') {
          ip = ip.substr(7)
        }
        obj[3] = { ...obj[3], ip }
        return request(...obj)
      })
      console.log('[OK]', decode(req.originalUrl))

      const cookies = moduleResponse.cookie
      if (!query.noCookie) {
        if (Array.isArray(cookies) && cookies.length > 0) {
          if (req.protocol === 'https') {
            res.append(
              'Set-Cookie',
              cookies.map((cookie) => cookie + '; SameSite=None; Secure'),
            )
          } else {
            res.append('Set-Cookie', cookies)
          }
        }
      }
      res.status(moduleResponse.status).send(moduleResponse.body)
    } catch (moduleResponse) {
      console.log('[ERR]', decode(req.originalUrl), {
        status: moduleResponse && moduleResponse.status,
      })
      if (!moduleResponse || !moduleResponse.body) {
        res.status(404).send({ code: 404, data: null, msg: 'Not Found' })
        return
      }
      if (moduleResponse.body.code == '301') moduleResponse.body.msg = '需要登录'
      if (!query.noCookie) {
        res.append('Set-Cookie', moduleResponse.cookie)
      }
      res.status(moduleResponse.status).send(moduleResponse.body)
    }
  })
}

export default app
