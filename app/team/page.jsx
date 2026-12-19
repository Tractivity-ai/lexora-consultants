import LandingPage, { pageMetadata } from '../../components/LandingPage';

export const metadata = pageMetadata('/team');

export default function Page() {
  return <LandingPage path="/team" />;
}