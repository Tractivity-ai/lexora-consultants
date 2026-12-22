import LandingPage, { pageMetadata } from '../../components/LandingPage';

// Served ready-made and refreshed at most every five minutes, so that scheduled posts still appear on time.
export const revalidate = 300;
export async function generateMetadata() { return pageMetadata('/practice-areas'); }

export default function Page() {
  return <LandingPage path="/practice-areas" />;
}