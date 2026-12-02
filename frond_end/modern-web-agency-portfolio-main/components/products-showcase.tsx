'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  Briefcase,
  Check,
  ArrowRight,
  BookOpen,
  PlayCircle,
  LayoutGrid,
  Layers,
  Clock,
  Tag,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CTASection } from '@/components/ui/cta-section';
import { ProductRichText } from '@/components/product-rich-text';
import type { SiteProduct } from '@/lib/product-api';

/** 产品图标：按分类匹配，未命中用通用图标 */
function productIcon(category: string): React.ComponentType<{ className?: string }> {
  if (category.includes('教育')) return GraduationCap;
  if (category.includes('建站') || category.includes('企业')) return Briefcase;
  if (category.includes('工具') || category.includes('办公')) return Layers;
  return LayoutGrid;
}

/** 主题色板：数据库没有存主题色，按顺序循环分配 */
const ACCENTS = [
  {
    gradient: 'from-blue-500 via-indigo-500 to-violet-600',
    soft: 'bg-blue-500/10',
    text: 'text-blue-600 dark:text-blue-400',
    chip: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  },
  {
    gradient: 'from-emerald-500 via-teal-500 to-cyan-600',
    soft: 'bg-emerald-500/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    chip: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  {
    gradient: 'from-orange-500 via-amber-500 to-yellow-500',
    soft: 'bg-orange-500/10',
    text: 'text-orange-600 dark:text-orange-400',
    chip: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
  },
  {
    gradient: 'from-fuchsia-500 via-purple-500 to-indigo-600',
    soft: 'bg-fuchsia-500/10',
    text: 'text-fuchsia-600 dark:text-fuchsia-400',
    chip: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300',
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
};

interface ProductsShowcaseProps {
  /** 服务端预取的启用中产品（来自后台产品管理） */
  initialProducts: SiteProduct[];
}

export function ProductsShowcase({ initialProducts }: ProductsShowcaseProps) {
  const [activeId, setActiveId] = React.useState<number | null>(
    initialProducts[0]?.id ?? null
  );

  const activeIndex = Math.max(
    0,
    initialProducts.findIndex((p) => p.id === activeId)
  );
  const active = initialProducts[activeIndex];
  const accent = ACCENTS[activeIndex % ACCENTS.length];

  if (!active) {
    return (
      <div className="container mx-auto flex min-h-[50vh] flex-col items-center justify-center px-4 py-20 text-center">
        <FileText className="h-12 w-12 text-muted-foreground/50" />
        <h1 className="mt-4 text-2xl font-bold">暂无上架产品</h1>
        <p className="mt-2 text-muted-foreground">
          产品正在整理中，请稍后再来查看。
        </p>
        <Button className="mt-6" asChild>
          <Link href="/contact">联系我们</Link>
        </Button>
      </div>
    );
  }

  const ActiveIcon = productIcon(active.category);

  return (
    <div className="flex flex-col">
      {/* 大标题 Banner */}
      <section className="relative flex items-center justify-center overflow-hidden py-20 sm:py-24">
        <Image
          src="/images/jiaoshi.jpg"
          alt="职业教育场景 Banner"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60" />
        <div className="container relative z-10 mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-3 text-sm font-medium tracking-[0.2em] text-white/80">
              Our Products
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white drop-shadow-lg sm:text-5xl md:text-6xl">
              我们的产品
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-white/90 drop-shadow">
              覆盖教学教务、学生管理、校务办公等职业教育全场景，助力院校数字化转型。
            </p>
          </motion.div>
        </div>
      </section>

      {/* 产品选择卡片 */}
      <section className="sticky top-16 z-30 border-y bg-background/80 py-3 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            {initialProducts.map((product, index) => {
              const Icon = productIcon(product.category);
              const isActive = product.id === active.id;
              const itemAccent = ACCENTS[index % ACCENTS.length];
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setActiveId(product.id)}
                  className={cn(
                    'group relative flex items-center gap-3 overflow-hidden rounded-xl border px-4 py-3 text-left transition-all duration-300',
                    isActive
                      ? 'border-transparent text-white shadow-lg'
                      : 'bg-card/60 hover:border-primary/40 hover:shadow-md'
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="product-active-bg"
                      className={cn('absolute inset-0 bg-gradient-to-r', itemAccent.gradient)}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <span
                    className={cn(
                      'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors',
                      isActive ? 'bg-white/20' : cn(itemAccent.soft, itemAccent.text)
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="relative min-w-0">
                    <span className="block truncate text-sm font-semibold">
                      {product.name}
                    </span>
                    <span
                      className={cn(
                        'block truncate text-xs',
                        isActive ? 'text-white/80' : 'text-muted-foreground'
                      )}
                    >
                      {product.category}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 选中产品的详情 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial="initial"
          animate="animate"
          exit="exit"
          variants={{
            initial: { opacity: 0 },
            animate: { opacity: 1, transition: { staggerChildren: 0.08 } },
            exit: { opacity: 0, transition: { duration: 0.15 } },
          }}
        >
          {/* 产品主展示：左右结构 */}
          <section className="bg-muted/30 py-14 sm:py-16">
            <div className="container mx-auto px-4">
              <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
                {/* 左侧文案 */}
                <motion.div variants={fadeUp} transition={{ duration: 0.4 }}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={cn(
                        'flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm',
                        accent.soft,
                        accent.text
                      )}
                    >
                      <ActiveIcon className="h-6 w-6" />
                    </span>
                    <Badge
                      variant="outline"
                      className={cn('rounded-full border-transparent', accent.chip)}
                    >
                      <Tag className="mr-1 h-3 w-3" />
                      {active.category}
                    </Badge>
                    {active.subTitle && (
                      <span className="text-sm text-muted-foreground">
                        {active.subTitle}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
                    {active.name}
                  </h2>
                  {active.summary && (
                    <p className="mt-4 leading-7 text-muted-foreground">
                      {active.summary}
                    </p>
                  )}

                  {active.toc.length > 0 && (
                    <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                      {active.toc.slice(0, 6).map((item) => (
                        <li key={item.id} className="flex items-start gap-2.5 text-sm">
                          <span
                            className={cn(
                              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-white',
                              accent.gradient
                            )}
                          >
                            <Check className="h-3 w-3" />
                          </span>
                          <span className="leading-5">{item.title}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                    <Button size="lg" className="group gap-2" asChild>
                      <Link href={`/products/${active.id}`}>
                        <LayoutGrid className="h-4 w-4" />
                        查看产品详情
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Button>
                    <Button size="lg" variant="outline" className="gap-2" asChild>
                      <Link href="/contact">
                        <PlayCircle className="h-4 w-4" />
                        预约产品演示
                      </Link>
                    </Button>
                  </div>
                </motion.div>

                {/* 右侧：产品信息卡 */}
                <motion.div variants={fadeUp} transition={{ duration: 0.45 }}>
                  <div className="relative">
                    <div
                      className={cn(
                        'absolute -inset-4 rounded-[2rem] bg-gradient-to-br opacity-20 blur-2xl',
                        accent.gradient
                      )}
                    />
                    <div className="relative overflow-hidden rounded-2xl border bg-card shadow-2xl">
                      <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
                        <span className="h-3 w-3 rounded-full bg-red-400" />
                        <span className="h-3 w-3 rounded-full bg-yellow-400" />
                        <span className="h-3 w-3 rounded-full bg-green-400" />
                        <span className="ml-3 hidden rounded-md bg-background px-3 py-1 text-xs text-muted-foreground sm:inline">
                          https://app.sjcode.cn/products/{active.id}
                        </span>
                      </div>

                      <div className={cn('relative bg-gradient-to-br p-6 sm:p-8', accent.gradient)}>
                        <div className="flex items-center justify-between text-white/90">
                          <div className="flex items-center gap-2.5">
                            <ActiveIcon className="h-7 w-7" />
                            <span className="text-lg font-bold text-white">{active.name}</span>
                          </div>
                          <span className="rounded-full bg-white/20 px-3 py-1 text-xs text-white backdrop-blur">
                            在售
                          </span>
                        </div>

                        {active.summary && (
                          <p className="mt-5 line-clamp-3 text-sm leading-6 text-white/90">
                            {active.summary}
                          </p>
                        )}

                        <div className="mt-5 grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-white/15 p-3 text-center backdrop-blur-md">
                            <div className="text-sm font-bold text-white">
                              {active.category}
                            </div>
                            <div className="mt-0.5 text-[11px] leading-tight text-white/80">
                              产品分类
                            </div>
                          </div>
                          <div className="rounded-xl bg-white/15 p-3 text-center backdrop-blur-md">
                            <div className="text-sm font-bold text-white">
                              {active.toc.length || '—'}
                            </div>
                            <div className="mt-0.5 text-[11px] leading-tight text-white/80">
                              正文章节
                            </div>
                          </div>
                        </div>

                        {active.toc.length > 0 && (
                          <div className="mt-5 space-y-2.5">
                            {active.toc.slice(0, 3).map((item, i) => (
                              <motion.div
                                key={item.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 + i * 0.12, duration: 0.4 }}
                                className="flex items-center gap-3 rounded-xl bg-white/90 px-4 py-3 shadow-sm"
                              >
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground/5">
                                  <FileText className="h-4 w-4 text-foreground/70" />
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-semibold text-foreground">
                                    {item.title}
                                  </div>
                                  <div className="truncate text-xs text-muted-foreground">
                                    {item.level === 2 ? '主章节' : '子章节'}
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {active.updateTime && (
                      <div className="absolute -right-3 -top-3 flex items-center gap-1.5 rounded-full bg-card px-4 py-2 text-xs font-semibold shadow-xl ring-1 ring-border">
                        <Clock className={cn('h-4 w-4', accent.text)} />
                        更新于 {active.updateTime.slice(0, 10)}
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* 产品正文（后台富文本） */}
          {active.content && (
            <section className="py-16 sm:py-20">
              <div className="container mx-auto px-4">
                <motion.div variants={fadeUp} className="mx-auto max-w-2xl text-center">
                  <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">产品详情</h3>
                  <p className="mt-3 text-muted-foreground">
                    {active.name}的功能介绍、方案说明与常见问题
                  </p>
                </motion.div>

                <motion.div
                  variants={fadeUp}
                  className="mx-auto mt-10 max-w-4xl rounded-2xl border bg-card p-6 shadow-sm sm:p-10"
                >
                  <ProductRichText html={active.content} />
                </motion.div>

                <div className="mt-8 text-center">
                  <Button variant="outline" className="gap-2" asChild>
                    <Link href={`/products/${active.id}`}>
                      <BookOpen className="h-4 w-4" />
                      查看完整产品文档
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </section>
          )}
        </motion.div>
      </AnimatePresence>

      {/* 底部 CTA */}
      <CTASection
        heading="想了解哪款产品更适合您？"
        description="告诉我们您的使用场景与规模，产品顾问将在 1 个工作日内为您提供专属方案与演示环境。"
        badgeText="免费咨询"
        primaryButton={{
          text: '联系产品顾问',
          url: '/contact',
          icon: <ArrowRight className="h-4 w-4" />,
        }}
        secondaryButton={{
          text: '浏览帮助文档',
          url: '/help',
          icon: <BookOpen className="h-4 w-4" />,
        }}
      />
    </div>
  );
}
