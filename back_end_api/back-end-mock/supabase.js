/**
 * Supabase 客户端封装
 *
 * 用于「首页焦点图」功能：
 *  - 数据库表 public.hero_slides（在 Supabase Dashboard 的 SQL Editor 中执行建表 SQL）
 *  - 存储桶 hero-images（公开读，由本模块在首次上传时自动创建）
 *
 * 凭证从环境变量读取（.env 文件，随 npm start / npm dev 自动加载）：
 *  - SUPABASE_URL                形如 https://xxxx.supabase.co
 *  - SUPABASE_SERVICE_ROLE_KEY   service_role 密钥（仅在后端使用，切勿提交/暴露到前端）
 *
 * 未配置时相关接口返回友好提示，不影响其他 mock 接口。
 */
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL || ''
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

/** 存放轮播图片的公开存储桶名 */
export const BUCKET_NAME = 'hero-images'
/** 对应的数据库表名 */
export const HERO_TABLE = 'hero_slides'

/** 存放富文本编辑器上传图片的公开存储桶名 */
export const EDITOR_BUCKET = 'editor-images'
/** 产品管理对应的数据库表名 */
export const PRODUCT_TABLE = 'products'

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY)

/** Supabase 主机名（仅用于错误提示，便于定位配置问题） */
const SUPABASE_HOST = (() => {
  try {
    return new URL(SUPABASE_URL).host
  } catch {
    return SUPABASE_URL
  }
})()

/** 判断响应体是不是 HTML 错误页（网关 / CDN 回源失败时返回） */
function isHtmlPayload(value) {
  const s = String(value || '').trim()
  return /^\s*<(!doctype|html)/i.test(s) || /<html[\s>]/i.test(s)
}

/** 从 HTML 错误页里提取 HTTP 状态码（Cloudflare 形如 "Error code 521"） */
function extractHtmlErrorCode(html) {
  const s = String(html || '')
  const m = s.match(/error code[:\s]*(\d{3})/i) || s.match(/<title>[^|]*\|\s*(\d{3})\s*:/i)
  return m ? m[1] : ''
}

/** 压缩成一行可读文本，确保不会把整页 HTML 抛给前端 */
function compactMessage(value) {
  const s = String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!s) return '未知错误'
  return s.length > 200 ? `${s.slice(0, 200)}…` : s
}

/**
 * 把 Supabase / PostgREST 的原始错误翻译成可读的中文提示
 *
 * 原始错误对外不可读（例如 "TypeError: fetch failed" 或整页 HTML 错误页），
 * 这里按成因分类，给出可执行的排查方向：
 *  1. 网关 / CDN 回源失败（项目被暂停或回收，HTML 错误页）
 *  2. 网络 / DNS 不可达（域名失效、没网、防火墙拦截）
 *  3. 密钥无效或权限不足
 *  4. 数据表 / 存储桶缺失
 *
 * @param {object} error Supabase 返回的 error 对象
 * @param {string} action 出错的动作描述，例如「读取焦点图」
 */
export function describeSupabaseError(error, action = '访问 Supabase') {
  if (!error) return `${action}失败：未知错误`

  const status = Number(error.status || error.statusCode || 0)
  const raw = [error.message, error.details, error.hint, error.code].filter(Boolean).join(' ')
  const text = raw.toLowerCase()

  // 0) 网关 / CDN 返回 HTML 错误页：Supabase 项目被暂停或回收时最常见
  if (isHtmlPayload(error.message)) {
    const code = extractHtmlErrorCode(error.message)
    if (['521', '522', '523', '524'].includes(code)) {
      return `Supabase 项目不可用（${action}失败）：${SUPABASE_HOST} 回源失败（HTTP ${code}），项目可能已暂停或被回收，请到 Supabase 控制台确认项目状态`
    }
    return `Supabase 服务返回异常响应（${action}失败）：上游返回了错误页${code ? `（HTTP ${code}）` : ''}，请检查 ${SUPABASE_HOST} 是否正常`
  }

  // 1) 网络 / DNS 不可达
  if (
    /fetch failed|enotfound|econnrefused|econnreset|etimedout|eai_again|socket hang up|network error|certificate|unable to resolve/.test(
      text
    )
  ) {
    return `Supabase 服务不可达（${action}失败）：无法连接 ${SUPABASE_HOST}，请检查 .env 中的 SUPABASE_URL 是否正确、项目是否仍存在，以及本机网络能否访问该域名`
  }

  // 2) 密钥无效 / 权限不足
  if (/invalid api key|jwt|unauthorized|forbidden|api[_ ]?key|permission denied|401|403/.test(text)) {
    return `Supabase 密钥无效或权限不足（${action}失败）：请检查 .env 中的 SUPABASE_SERVICE_ROLE_KEY`
  }

  // 3) 数据表 / 存储桶缺失
  if (/does not exist|pgrst204|pgrst205|schema cache|not found|404|relation .* not found/.test(text)) {
    return `Supabase 数据结构缺失（${action}失败）：请先在 Supabase SQL Editor 中创建所需的数据表，并在 Data API 设置中开放访问`
  }

  // 4) 上游 5xx（JSON 形式的网关 / 服务端错误）
  if (status >= 500) {
    return `Supabase 服务异常（${action}失败）：上游返回 HTTP ${status}，请稍后重试或检查 ${SUPABASE_HOST} 的项目状态`
  }

  return `${action}失败：${compactMessage(error.message || raw)}`
}

export const supabase = supabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } })
  : null

/** 存储桶是否已确认存在（避免每次上传都查询） */
const BUCKET_READY = {}

/** 首次上传前确保存储桶存在（不存在则创建公开桶） */
async function ensureBucket(name) {
  if (!supabase) return
  const { data } = await supabase.storage.getBucket(name)
  if (!data) {
    const { error } = await supabase.storage.createBucket(name, { public: true })
    if (error) {
      const msg = String(error.message || '').toLowerCase()
      // 桶已存在（并发/残留）时忽略，其他错误抛出
      if (!msg.includes('exist') && !msg.includes('duplicate')) throw error
    }
  }
}

/** 首次上传前确保焦点图存储桶存在 */
export async function ensureHeroBucket() {
  if (!supabase || BUCKET_READY[BUCKET_NAME]) return
  await ensureBucket(BUCKET_NAME)
  BUCKET_READY[BUCKET_NAME] = true
}

/** 首次上传前确保编辑器图片存储桶存在 */
export async function ensureEditorBucket() {
  if (!supabase || BUCKET_READY[EDITOR_BUCKET]) return
  await ensureBucket(EDITOR_BUCKET)
  BUCKET_READY[EDITOR_BUCKET] = true
}

/** 数据库行（snake_case）→ API 字段（camelCase） */
export function toHeroApi(row = {}) {
  return {
    id: row.id,
    title: row.title ?? '',
    subtitle: row.subtitle ?? '',
    badge: row.badge ?? '',
    imageUrl: row.image_url ?? '',
    imageAlt: row.image_alt ?? '',
    linkUrl: row.link_url ?? '',
    enabled: row.enabled ?? true,
    sortOrder: row.sort_order ?? 0,
    createTime: row.created_at ? String(row.created_at).replace('T', ' ').slice(0, 19) : '',
    updateTime: row.updated_at ? String(row.updated_at).replace('T', ' ').slice(0, 19) : ''
  }
}

/** API 字段（camelCase）→ 数据库列（snake_case），只保留请求中传入的字段 */
export function toHeroRow(body = {}) {
  const map = {
    title: 'title',
    subtitle: 'subtitle',
    badge: 'badge',
    imageUrl: 'image_url',
    imageAlt: 'image_alt',
    linkUrl: 'link_url',
    enabled: 'enabled',
    sortOrder: 'sort_order'
  }
  const row = {}
  for (const [key, column] of Object.entries(map)) {
    if (body[key] !== undefined) row[column] = body[key]
  }
  return row
}

/** 从图片公开 URL 中解析出存储对象路径（用于删除旧图） */
export function extractStoragePath(imageUrl, bucket = BUCKET_NAME) {
  const marker = `/storage/v1/object/public/${bucket}/`
  const idx = String(imageUrl || '').indexOf(marker)
  if (idx < 0) return null
  return decodeURIComponent(String(imageUrl).slice(idx + marker.length).split('?')[0])
}

/** 产品表：数据库行（snake_case）→ API 字段（camelCase） */
export function toProductApi(row = {}) {
  return {
    id: row.id,
    name: row.name ?? '',
    subTitle: row.sub_title ?? '',
    category: row.category ?? '其它',
    summary: row.summary ?? '',
    content: row.content ?? '',
    enabled: row.enabled ?? true,
    sortOrder: row.sort_order ?? 0,
    createTime: row.created_at ? String(row.created_at).replace('T', ' ').slice(0, 19) : '',
    updateTime: row.updated_at ? String(row.updated_at).replace('T', ' ').slice(0, 19) : ''
  }
}

/** 产品表：API 字段（camelCase）→ 数据库列（snake_case），只保留请求中传入的字段 */
export function toProductRow(body = {}) {
  const map = {
    name: 'name',
    subTitle: 'sub_title',
    category: 'category',
    summary: 'summary',
    content: 'content',
    enabled: 'enabled',
    sortOrder: 'sort_order'
  }
  const row = {}
  for (const [key, column] of Object.entries(map)) {
    if (body[key] !== undefined) row[column] = body[key]
  }
  return row
}
