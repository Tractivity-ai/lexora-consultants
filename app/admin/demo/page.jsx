import { notFound } from 'next/navigation';
import { demoEnabled } from '../../../lib/admin-auth';
import DemoLogin from './DemoLogin';

export const dynamic = 'force-dynamic';
export default function Page() {
  if (!demoEnabled()) notFound();
  return <DemoLogin />;
}
