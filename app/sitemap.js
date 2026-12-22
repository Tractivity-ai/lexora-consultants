import { getPage, getPractices, getPosts, getLandingPages } from '../content/read';
import { SITE_URL } from '../components/siteInfo';
// Served ready-made and refreshed at most every five minutes, so that scheduled posts still appear on time.
export const revalidate = 300;
export default async function sitemap() {
  const routes = ['/practice-areas', '/firm', '/team', '/blogs', '/contact'];
  const pages = await Promise.all(routes.map(getPage));
  const paths = ['/', '/cinematic', ...routes.filter((route, i) => !pages[i].noindex),
    ...(await getPractices()).filter(p => !p.noindex).map(p => '/practice-areas/' + p.slug),
    ...(await getPosts()).filter(p => !p.noindex).map(p => '/blogs/' + p.slug),
    ...(await getLandingPages()).filter(p => !p.noindex).map(p => '/pages/' + p.slug)];
  return paths.map(path => ({ url: SITE_URL + path }));
}
