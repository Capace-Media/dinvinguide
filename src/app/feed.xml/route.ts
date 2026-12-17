import { getPosts } from "@/lib/api/posts/get-posts";
import { buildRss } from "@/lib/utils/seo/build-rss";

// The feed is rendered at build time and again at most once an hour.
export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const posts = await getPosts({ first: 50 });

  const xml = buildRss(
    {
      baseUrl,
      title: "DinVinguide.se",
      description: "Artiklar om vin, mat och dryck från DinVinguide.se",
    },
    posts?.edges.map((edge) => edge.node) ?? [],
  );

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
