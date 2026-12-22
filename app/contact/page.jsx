import LandingPage, { pageMetadata } from '../../components/LandingPage';

export const dynamic = 'force-dynamic';
export async function generateMetadata() { return pageMetadata('/contact'); }

export default function Page() {
  return <LandingPage path="/contact" />;
}