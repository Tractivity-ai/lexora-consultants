import Walkthrough from '../../components/Walkthrough';
import FinalScene from '../../components/FinalScene';

export const metadata = {
  title: 'Lexora Advocates & Consultants | Nagpur',
  description: 'Explore the Lexora Advocates & Consultants firm and its legal practice areas in Nagpur.',
  alternates: { canonical: '/cinematic' },
  robots: { index: process.env.VERCEL_ENV !== 'preview', follow: true },
  icons: { icon: '/cinematic/ui/icon.png' },
};

export default function Page() {
  return (
    <>
      <Walkthrough />
      <FinalScene />
    </>
  );
}
