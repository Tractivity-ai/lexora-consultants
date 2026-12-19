import { notFound } from 'next/navigation';
import LandingPage, { postMetadata } from '../../../components/LandingPage';
import { getPosts } from '../../../content/read';
export const dynamic = 'force-dynamic';
async function findPost(params) {
  const { slug } = await params;
  const article = (await getPosts()).find(post => post.slug === slug);
  if (!article) notFound();
  return article;
}
export async function generateMetadata({ params }) { return postMetadata(await findPost(params)); }
export default async function Page({ params }) { return <LandingPage path="/blogs" article={await findPost(params)} />; }
