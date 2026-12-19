import LandingPage, { pageMetadata } from '../../components/LandingPage';

export const metadata = pageMetadata('/contact');

export default function Page() {
  return <LandingPage path="/contact" />;
}