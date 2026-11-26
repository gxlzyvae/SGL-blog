import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

import { siteConfig, profile, siteStartYear, siteCurrentYear } from '@/config/site';
import { getPosts, postUrl } from '@/utils/blog';

/** 版权年份：与页脚同一套规则，同一年时只显示一个 */
const copyrightYears =
  siteCurrentYear > siteStartYear ? `${siteStartYear}–${siteCurrentYear}` : `${siteCurrentYear}`;

/** 极简 XML 转义：作者名来自配置文件，稳妥起见仍然处理一遍 */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET(context: APIContext) {
  const posts = await getPosts();
  const author = escapeXml(profile.name);

  return rss({
    title: siteConfig.name,
    description: siteConfig.description,
    site: context.site ?? siteConfig.url,
    trailingSlash: false,
    // RSS 2.0 的 <author> 必须是邮箱，所以作者名改用 Dublin Core 的 dc:creator
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: postUrl(post),
      categories: [post.data.category, ...post.data.tags],
      customData: `<dc:creator>${author}</dc:creator>`,
    })),
    customData: `<language>zh-cn</language><copyright>© ${copyrightYears} ${escapeXml(siteConfig.name)}</copyright>`,
  });
}
