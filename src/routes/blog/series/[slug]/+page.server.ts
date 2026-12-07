import { error } from "@sveltejs/kit";
import { getSeries, series } from "#lib/posts/series.js";

export const load = async ({ parent, params }) => {
  const { posts } = await parent();
  const { slug } = params;

  const matchedSeries = getSeries(slug);
  if (!matchedSeries) error(404, `No series found for "${slug}"`);

  const seriesPosts = posts
    .filter((p) => p.meta.series === slug)
    .sort((a, b) => Temporal.PlainDate.compare(b.meta.publishedOn, a.meta.publishedOn));

  return { series: matchedSeries, seriesPosts };
};

export const entries = () => {
  return series.map((s) => ({ slug: s.slug }));
};
