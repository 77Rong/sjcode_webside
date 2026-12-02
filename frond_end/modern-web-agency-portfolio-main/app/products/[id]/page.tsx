import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchActiveProductsServer, fetchProductByIdServer } from '@/lib/product-api';
import { ProductDetailView } from './product-detail-view';

// 产品正文来自后台（Supabase），每次访问都读取最新数据
export const dynamic = 'force-dynamic';

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

/**
 * 动态生成 SEO 元数据
 */
export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProductByIdServer(id);
  if (!product) {
    return { title: '产品未找到' };
  }
  return {
    title: product.name,
    description: (product.summary || product.subTitle || product.name).slice(0, 120),
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const product = await fetchProductByIdServer(id);
  if (!product) {
    notFound();
  }

  const allProducts = await fetchActiveProductsServer();
  return <ProductDetailView product={product} allProducts={allProducts} />;
}
