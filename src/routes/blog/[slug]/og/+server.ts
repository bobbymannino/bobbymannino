import { error } from "@sveltejs/kit";
import { HeartIcon, renderIcon } from "#lib/icons.js";
import { listPosts } from "#lib/posts/index.js";
import { getPostLikeStatus } from "#lib/server/post-likes.js";
import { nodeToJpeg } from "./component-to-jpeg";

const width = 738;
const height = 360;

export const GET = async ({ params, url }) => {
  const post = listPosts().find((post) => post.meta.slug == params.slug);
  if (!post) error(404, "No post with that slug found");

  const dark = url.searchParams.has("dark");

  const bg = dark ? "black" : "#f4f4f5";
  const metaColor = dark ? "white" : "black";

  const publishedOn = post.meta.publishedOn ?? Temporal.Now.plainDateISO();
  const meta = `${publishedOn.toLocaleString()} • ${post.meta.readingTime} min read • By Bobby Mannino`;
  // Likes are a nice-to-have: a Dragonfly outage must not break share previews
  const likes = await Promise.race([
    getPostLikeStatus(params.slug, null).then(
      (status) => status.count,
      () => 0,
    ),
    new Promise<number>((resolve) => setTimeout(() => resolve(0), 1000)),
  ]);
  const heartIcon = `data:image/svg+xml,${encodeURIComponent(
    renderIcon(HeartIcon, { mode: "raw", size: 20 }).replaceAll("currentColor", metaColor),
  )}`;

  const node = {
    type: "div",
    props: {
      style: {
        width: "738px",
        height: "360px",
        boxSizing: "border-box",
        backgroundColor: bg,
        borderBottom: "36px solid #0675ff",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        justifyContent: "flex-end",
        padding: "16px",
        position: "relative",
      },
      children: [
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              color: "#0675ff",
              position: "absolute",
              left: "8px",
              top: "8px",
              fontSize: "15px",
            },
            children: "bobman.dev",
          },
        },
        {
          type: "div",
          props: {
            style: {
              fontWeight: 800,
              fontSize: "50px",
              color: "#0675ff",
              textAlign: "right",
            },
            children: post.meta.title,
          },
        },
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "20px",
              marginTop: "8px",
              textAlign: "right",
              color: metaColor,
            },
            children:
              likes > 0
                ? [
                    `${likes}`,
                    {
                      type: "img",
                      props: {
                        src: heartIcon,
                        width: 20,
                        height: 20,
                      },
                    },
                    ` • ${meta}`,
                  ]
                : meta,
          },
        },
      ],
    },
  };

  const jpeg = await nodeToJpeg(node, { width, height });

  return new Response(jpeg, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Disposition": `inline; filename="${params.slug}.jpg"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
};
