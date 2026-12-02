/**
 * 前台站点产品接口（对接 back-end-mock 的 /api/product/active、/api/product/:id）
 *
 * 数据实际存储在 Supabase（products 表），由后端转发；
 * 正文 content 为后台 WangEditor 保存的富文本 HTML。
 *
 * 注意：本文件仅在服务端组件中使用（会引入 sanitize-html），
 * 不要在 'use client' 组件里 import，否则会把 Node 依赖打进浏览器包。
 */

import sanitizeHtml from 'sanitize-html';
import { apiBase } from './api-base';
import { products as staticProducts } from './products-data';

/** 正文标题（用于详情页左侧目录） */
export interface ProductTocItem {
  id: string;
  title: string;
  level: 2 | 3;
}

/** 前台展示用的产品结构 */
export interface SiteProduct {
  id: number;
  name: string;
  subTitle: string;
  category: string;
  summary: string;
  /** 已清洗的富文本 HTML */
  content: string;
  /** 从 content 的 h2/h3 提取的目录 */
  toc: ProductTocItem[];
  sortOrder: number;
  updateTime: string;
}

/** 富文本清洗配置：保留 WangEditor 常用的排版标签与行内样式，过滤脚本等危险内容 */
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'br', 'hr', 'div', 'span',
    'strong', 'b', 'em', 'i', 'u', 's', 'del', 'sub', 'sup', 'mark', 'code', 'pre',
    'blockquote', 'ul', 'ol', 'li',
    'a', 'img', 'figure', 'figcaption',
    'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'colgroup', 'col',
    'video', 'source'
  ],
  allowedAttributes: {
    '*': ['class', 'style'],
    a: ['href', 'name', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'srcset'],
    video: ['src', 'controls', 'width', 'height', 'poster', 'preload'],
    source: ['src', 'type', 'media'],
    table: ['border', 'cellpadding', 'cellspacing', 'width'],
    th: ['colspan', 'rowspan', 'width', 'height'],
    td: ['colspan', 'rowspan', 'width', 'height'],
    col: ['span', 'width'],
    colgroup: ['span']
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedStyles: {
    '*': {
      color: [/^#(?:[0-9a-f]{3}){1,2}$/i, /^rgba?\(/i],
      'background-color': [/^#(?:[0-9a-f]{3}){1,2}$/i, /^rgba?\(/i],
      'text-align': [/^(?:left|right|center|justify)$/],
      'font-size': [/^\d+(?:px|em|rem|%)$/],
      'font-weight': [/^(?:normal|bold|[1-9]00)$/],
      'line-height': [/^[\d.]+(?:px|em|rem|%)?$/],
      width: [/^\d+(?:px|%)$/],
      height: [/^\d+(?:px|%)$/],
      'text-decoration': [/^(?:underline|line-through|none)$/],
      'padding-left': [/^\d+(?:px|em|rem|%)$/],
      'margin-left': [/^\d+(?:px|em|rem|%)$/]
    }
  },
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href || '';
      const isExternal = /^https?:\/\//i.test(href);
      return {
        tagName,
        attribs: {
          ...attribs,
          ...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})
        }
      };
    }
  }
};

/** 去掉标签，保留纯文本（用于生成目录标题） */
function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** 生成锚点 id（保留中英文与数字，其余转连字符） */
function slugify(text: string, fallback: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return slug || fallback;
}

/**
 * 清洗正文 HTML，并给 h2/h3 注入锚点 id、生成目录
 */
function buildContent(rawHtml: string): { content: string; toc: ProductTocItem[] } {
  const clean = sanitizeHtml(rawHtml || '', SANITIZE_OPTIONS);
  const toc: ProductTocItem[] = [];
  const used = new Map<string, number>();

  const content = clean.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, level: string, attrs: string, inner: string) => {
      const title = stripTags(inner);
      if (!title) return match;

      let id = slugify(title, `section-${toc.length + 1}`);
      const count = (used.get(id) || 0) + 1;
      used.set(id, count);
      if (count > 1) id = `${id}-${count}`;

      toc.push({ id, title, level: Number(level) as 2 | 3 });
      const cleanAttrs = attrs.replace(/\s*id=("[^"]*"|'[^']*')/gi, '');
      return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`;
    }
  );

  return { content, toc };
}

/** 后端字段（camelCase）规整为前台结构 */
function normalizeProduct(raw: Record<string, unknown>): SiteProduct | null {
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!name) return null;

  const { content, toc } = buildContent(typeof raw.content === 'string' ? raw.content : '');

  return {
    id: Number(raw.id) || 0,
    name,
    subTitle: typeof raw.subTitle === 'string' ? raw.subTitle : '',
    category: typeof raw.category === 'string' ? raw.category : '其它',
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    content,
    toc,
    sortOrder: Number(raw.sortOrder) || 0,
    updateTime: typeof raw.updateTime === 'string' ? raw.updateTime : ''
  };
}

/** 转义纯文本，供静态兜底数据拼接 HTML */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 后端不可用时的兜底数据：把原有静态产品数据转成富文本结构，
 * 保证页面仍然可以正常展示，不出现空白。
 */
const FALLBACK_PRODUCTS: SiteProduct[] = staticProducts.map((item, index) => {
  const html = [
    item.description ? `<p>${escapeHtml(item.description)}</p>` : '',
    item.highlights?.length
      ? `<h3>产品亮点</h3><ul>${item.highlights
          .map((h) => `<li>${escapeHtml(h)}</li>`)
          .join('')}</ul>`
      : '',
    item.features?.length
      ? `<h3>核心功能</h3>${item.features
          .map((f) => `<h4>${escapeHtml(f.title)}</h4><p>${escapeHtml(f.description)}</p>`)
          .join('')}`
      : '',
    item.scenarios?.length
      ? `<h3>应用场景</h3>${item.scenarios
          .map((s) => `<h4>${escapeHtml(s.title)}</h4><p>${escapeHtml(s.description)}</p>`)
          .join('')}`
      : ''
  ].join('');
  const { content, toc } = buildContent(html);

  return {
    id: index + 1,
    name: item.name,
    subTitle: item.tagline,
    category: '其它',
    summary: item.description,
    content,
    toc,
    sortOrder: index,
    updateTime: ''
  };
});

/** 读取启用中的产品（服务端，实时数据） */
export async function fetchActiveProducts(): Promise<SiteProduct[]> {
  const res = await fetch(`${apiBase()}/api/product/active`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store'
  });
  if (!res.ok) throw new Error('产品列表请求失败');

  const json = await res.json();
  if (json?.code !== 200) throw new Error(json?.msg || '产品列表读取失败');

  const list = Array.isArray(json?.data) ? json.data : [];
  const products = list
    .map((item: Record<string, unknown>) => normalizeProduct(item))
    .filter((p: SiteProduct | null): p is SiteProduct => Boolean(p));

  if (!products.length) throw new Error('暂无启用的产品');
  return products;
}

/** 服务端预取产品列表，失败时回退静态数据，不阻塞页面渲染 */
export async function fetchActiveProductsServer(): Promise<SiteProduct[]> {
  try {
    return await fetchActiveProducts();
  } catch (err) {
    console.error('[product] 服务端读取产品失败，使用静态兜底数据', err);
    return FALLBACK_PRODUCTS;
  }
}

/** 读取单个产品详情，失败时回退静态兜底数据 */
export async function fetchProductByIdServer(id: string): Promise<SiteProduct | null> {
  try {
    const res = await fetch(`${apiBase()}/api/product/${encodeURIComponent(id)}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('产品详情请求失败');

    const json = await res.json();
    if (json?.code !== 200 || !json?.data) throw new Error(json?.msg || '产品不存在');

    return normalizeProduct(json.data);
  } catch (err) {
    console.error('[product] 服务端读取产品详情失败，尝试静态兜底数据', err);
    return FALLBACK_PRODUCTS.find((p) => String(p.id) === String(id)) ?? null;
  }
}
