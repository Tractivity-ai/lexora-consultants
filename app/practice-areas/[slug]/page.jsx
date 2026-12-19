import { notFound } from 'next/navigation';
import LandingPage, { practices, practiceMetadata } from '../../../components/LandingPage';

export const dynamicParams = false;

export function generateStaticParams() {
  return practices.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const practice = practices.find(item => item.slug === slug);
  if (!practice) notFound();
  return practiceMetadata(practice);
}

export default async function Page({ params }) {
  const { slug } = await params;
  const practice = practices.find(item => item.slug === slug);
  if (!practice) notFound();
  return <LandingPage path="/practice-areas" practice={practice} />;
}