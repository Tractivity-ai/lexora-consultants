import LandingPage, { pageMetadata } from '../../components/LandingPage';

export const metadata = pageMetadata('/practice-areas');

export default function Page() {
  return <LandingPage path="/practice-areas" />;
}