import Walkthrough from '../../components/Walkthrough';
import FinalScene from '../../components/FinalScene';

// A private copy of /cinematic whose phone film plays from video pieces. For comparing the two; nothing links here.
export const metadata = {
  title: 'Film test | Lexora Advocates & Consultants',
  robots: { index: false, follow: false },
  icons: { icon: '/cinematic/ui/icon.png' },
};

export default function Page() {
  return (
    <>
      <Walkthrough video />
      <FinalScene video />
    </>
  );
}
