import axios from 'axios'

// 接口基地址：本地开发请求本地后端，线上部署（EdgeOne 云函数）请求同域的 /api
export const API_BASE = import.meta.env.DEV ? 'http://localhost:3000' : '/api'

const http = axios.create({ baseURL: API_BASE })

export default http
