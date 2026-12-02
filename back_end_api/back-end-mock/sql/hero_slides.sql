-- =====================================================================
-- 首页焦点图（Hero Slides）建表 SQL
-- 在 Supabase Dashboard → SQL Editor 中执行本文件全部内容
-- 说明：后端使用 service_role 密钥访问，service_role 具备 bypassrls 权限，
--       因此开启 RLS 后后端读写不受影响，而 anon / authenticated 无法直接读表。
-- =====================================================================

-- 1. 焦点图表
create table if not exists public.hero_slides (
  id         bigint generated always as identity primary key,
  title      text        not null default '',   -- 主标题
  subtitle   text        not null default '',   -- 副标题 / 描述
  badge      text        not null default '',   -- 顶部小标签
  image_url  text        not null default '',   -- 图片公开 URL（本地路径或 Supabase Storage 外链）
  image_alt  text        not null default '',   -- 图片替代文本（无障碍 / SEO）
  link_url   text        not null default '',   -- 点击跳转链接
  enabled    boolean     not null default true,  -- 是否启用
  sort_order int         not null default 0,     -- 排序值（小的在前）
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. updated_at 自动更新触发器
create or replace function public.set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_hero_slides_updated_at on public.hero_slides;
create trigger trg_hero_slides_updated_at
  before update on public.hero_slides
  for each row execute function public.set_updated_at();

-- 3. 开启行级安全（仅 service_role 可读写）
alter table public.hero_slides enable row level security;

-- 4. 种子数据（与前台兜底轮播内容一致，便于无缝过渡）
insert into public.hero_slides (title, subtitle, badge, image_url, image_alt, link_url, enabled, sort_order)
select * from (values
  (
    '高等教育过程管理专家',
    '世纪源创，专注于高等教育过程管理研发与服务，覆盖教学服务、学生管理、校务办公等核心场景',
    '现代化网站解决方案',
    '/images/xuexiao.webp',
    '校园全景',
    '/products',
    true,
    0
  ),
  (
    '让教务运转更高效',
    '打通排课、选课、考试、成绩全链路，灵活应对多校区、多教学点协同，让教务人员从繁琐事务中解放出来',
    '一站式教务管理平台',
    '/images/zoulang.jpg',
    '校园走廊',
    '/products',
    true,
    1
  ),
  (
    '构建智能化课程档案中枢',
    '从课程大纲到教学评估的每一份档案都能被准确归档、智能检索与多维分析，让教学资产持续增值',
    '课程档案全周期管理',
    '/images/caochang.jpg',
    '校园操场',
    '/products',
    true,
    2
  )
) as seed(title, subtitle, badge, image_url, image_alt, link_url, enabled, sort_order)
where not exists (select 1 from public.hero_slides);
