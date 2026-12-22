import LandingPage, { pageMetadata } from '../../components/LandingPage';

export const dynamic = 'force-dynamic';
export async function generateMetadata() { return pageMetadata('/team'); }

export default function Page() {
  return <LandingPage path="/team" />;
}