import { cn } from '@/lib/utils';

interface ProductRichTextProps {
  /** 已由服务端清洗过的富文本 HTML */
  html: string;
  className?: string;
}

/**
 * 产品正文渲染
 *
 * 内容来源：后台「产品管理 → 正本编辑」的 WangEditor 富文本，
 * 在 lib/product-api.ts 中完成 HTML 清洗后再传入，避免 XSS。
 * 排版样式见 app/globals.css 的 .product-rich-text。
 */
export function ProductRichText({ html, className }: ProductRichTextProps) {
  if (!html || !html.trim()) return null;

  return (
    <div
      className={cn('product-rich-text', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
