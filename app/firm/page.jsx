import LandingPage, { pageMetadata } from '../../components/LandingPage';

export const metadata = pageMetadata('/firm');

export default function Page() {
  return <LandingPage path="/firm" />;
}