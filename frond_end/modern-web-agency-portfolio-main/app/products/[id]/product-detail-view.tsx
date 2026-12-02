'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  GraduationCap,
  Briefcase,
  Layers,
  LayoutGrid,
  ArrowRight,
  Phone,
  Tag,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { ProductRichText } from '@/components/product-rich-text';
import type { SiteProduct } from '@/lib/product-api';

/** 产品图标：按分类匹配，未命中用通用图标 */
function productIcon(category: string): React.ComponentType<{ className?: string }> {
  if (category.includes('教育')) return GraduationCap;
  if (category.includes('建站') || category.includes('企业')) return Briefcase;
  if (category.includes('工具') || category.includes('办公')) return Layers;
  return LayoutGrid;
}

interface ProductDetailViewProps {
  product: SiteProduct;
  allProducts: SiteProduct[];
}

/**
 * 产品详情页
 *
 * 页面结构：
 *  ┌──────────────────────────────────────────────┐
 *  │  Banner：居中标题 + 副标题 + 面包屑             │
 *  ├────────┬─────────────────────────────────────┤
 *  │ 左侧栏 │  右侧正文（产品概述 + 后台富文本正文）  │
 *  │  目录  │                                     │
 *  └────────┴─────────────────────────────────────┘
 */
export function ProductDetailView({ product, allProducts }: ProductDetailViewProps) {
  const Icon = productIcon(product.category);
  const related = allProducts.filter((p) => p.id !== product.id);

  return (
    <div className="flex flex-col bg-white">
      {/* Banner */}
      <section className="relative flex items-center justify-center overflow-hidden">
        <div className="relative h-[280px] w-full sm:h-[320px]">
          <Image
            src="/images/jiaoshi.jpg"
            alt={`${product.name} Banner`}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/50" />
        </div>
        <div className="container absolute inset-0 z-10 mx-auto flex flex-col items-center justify-center px-4 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-lg sm:text-4xl md:text-5xl">
            {product.name}
          </h1>
          {product.subTitle && (
            <p className="mt-3 max-w-2xl text-base text-white/90 drop-shadow sm:text-lg">
              {product.subTitle}
            </p>
          )}
          <Breadcrumb className="mt-6">
            <BreadcrumbList className="text-white/85">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/products">产品</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-white">产品详情</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </section>

      {/* 主体：左侧目录 + 右侧正文 */}
      <section className="container mx-auto px-4 py-10 sm:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
          {/* 左侧目录 */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-slate-700">
                <Icon className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-semibold">{product.name}</span>
              </div>
              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs text-blue-700">
                <Tag className="h-3 w-3" />
                {product.category}
              </div>

              {product.toc.length > 0 && (
                <div className="mt-4 border-t pt-4">
                  <div className="mb-2 text-xs font-medium text-slate-400">本文目录</div>
                  <nav className="space-y-1.5 text-sm">
                    {product.toc.map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={cn(
                          'block rounded px-2 py-1.5 text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700',
                          item.level === 3 && 'pl-4 text-[13px]'
                        )}
                      >
                        {item.title}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              <div className="mt-5 rounded-md border border-blue-100 bg-blue-50/60 p-3 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 font-medium text-blue-700">
                  <Phone className="h-3.5 w-3.5" />
                  产品咨询
                </div>
                <p className="mt-1.5 leading-5">
                  如需了解{product.name}的部署方案、价格与试用，请联系我们。
                </p>
                <Button size="sm" className="mt-3 w-full" asChild>
                  <Link href="/contact">
                    在线咨询
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </aside>

          {/* 右侧正文 */}
          <article className="min-w-0">
            <section className="scroll-mt-24">
              <h2 className="border-l-4 border-blue-600 pl-3 text-lg font-semibold text-slate-800">
                产品概述
              </h2>
              <div className="mt-4">
                {product.summary ? (
                  <p className="leading-7 text-slate-700">{product.summary}</p>
                ) : (
                  <p className="leading-7 text-slate-700">
                    {product.name}
                    {product.subTitle ? `，${product.subTitle}` : ''}
                  </p>
                )}
              </div>
            </section>

            {product.content && (
              <section className="mt-10 scroll-mt-24">
                <h2 className="border-l-4 border-blue-600 pl-3 text-lg font-semibold text-slate-800">
                  产品文档
                </h2>
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
                  <ProductRichText html={product.content} />
                </div>
              </section>
            )}
          </article>
        </div>
      </section>

      {/* 相关产品 */}
      {related.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50/50 py-10">
          <div className="container mx-auto px-4">
            <h3 className="text-base font-semibold text-slate-800">相关产品</h3>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => {
                const PIcon = productIcon(p.category);
                return (
                  <Link
                    key={p.id}
                    href={`/products/${p.id}`}
                    className="group flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                      <PIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-800">{p.name}</div>
                      <div className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-500">
                        {p.summary || p.subTitle}
                      </div>
                    </div>
                    <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-500" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
