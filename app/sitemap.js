import { practices } from '../components/practiceContent';
import { SITE_URL } from '../components/siteInfo';

export default function sitemap() {
  const paths = ['/', '/cinematic', '/practice-areas', '/firm', '/team', '/blogs', '/contact',
    ...practices.map(({ slug }) => '/practice-areas/' + slug)];
  return paths.map(path => ({ url: SITE_URL + path }));
}
