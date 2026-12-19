import Walkthrough from '../../components/Walkthrough';
import FinalScene from '../../components/FinalScene';

export const metadata = {
  title: 'Litigation | Lexora Advocates & Consultants',
  robots: { index: false, follow: false },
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
