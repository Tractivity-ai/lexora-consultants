import { notFound } from 'next/navigation';
import LandingPage, { landingMetadata } from '../../../components/LandingPage';
import { getLandingPages } from '../../../content/read';
export const dynamic = 'force-dynamic';
async function findPage(params) {
  const { slug } = await params;
  const page = (await getLandingPages()).find(entry => entry.slug === slug);
  if (!page) notFound();
  return page;
}
export async function generateMetadata({ params }) { return landingMetadata(await findPage(params)); }
export default async function Page({ params }) {
  const page = await findPage(params);
  return <LandingPage path={'/pages/' + page.slug} customPage={page} />;
}
