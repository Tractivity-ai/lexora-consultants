import LandingPage, { pageMetadata } from '../../components/LandingPage';

export const metadata = pageMetadata('/blogs');

export default function Page() {
  return <LandingPage path="/blogs" />;
}