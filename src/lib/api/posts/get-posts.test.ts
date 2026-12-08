import { beforeEach, describe, expect, it, vi } from "vitest";

const wpQuery = vi.hoisted(() => vi.fn());
vi.mock("@/lib/wp/client", () => ({ wpQuery }));
vi.mock("server-only", () => ({}));

import { getPost, getSchoolPosts } from "./get-posts";

const post = {
  __typename: "Post",
  id: "post-1",
  slug: "gaja",
  uri: "/gaja/",
  author: { node: { name: "Sofia Ander", slug: "sofiaander" } },
};
const page = {
  __typename: "Page",
  id: "page-1",
  slug: "barolo",
  uri: "/vinskolan/barolo/",
  author: { node: { name: "Anders Levander" } },
};

describe("getSchoolPosts", () => {
  beforeEach(() => {
    wpQuery.mockReset();
  });

  it("returns null when the school page does not exist", async () => {
    wpQuery.mockResolvedValue({ page: null });

    expect(await getSchoolPosts("/skolor/missing")).toBeNull();
  });

  it("returns an empty list when the page has no linked items", async () => {
    wpQuery.mockResolvedValue({ page: { acf_overviewPage: null } });

    expect(await getSchoolPosts("/skolor/empty")).toEqual([]);
  });

  it("drops empty entries and keeps posts and pages in order", async () => {
    wpQuery.mockResolvedValue({
      page: { acf_overviewPage: { sidor: [post, null, page] } },
    });

    expect(await getSchoolPosts("/skolor/barbaresco-skolan")).toEqual([
      post,
      page,
    ]);
  });
});

function postBy(databaseId: number) {
  return {
    post: {
      slug: "detta-ar-ett-test",
      author: { node: { databaseId, slug: "someone" } },
    },
  };
}

describe("getPost", () => {
  beforeEach(() => {
    wpQuery.mockReset();
  });

  it("returns a post by a writer", async () => {
    wpQuery.mockResolvedValue(postBy(12));

    expect(await getPost("/anders/a")).toMatchObject({
      slug: "detta-ar-ett-test",
    });
  });

  it("returns nothing for a post by cmadmin, the IT account, so it is a 404", async () => {
    wpQuery.mockResolvedValue(postBy(50));

    expect(await getPost("/cmadmin/detta-ar-ett-test")).toBeNull();
  });

  it("returns nothing when the post does not exist", async () => {
    wpQuery.mockResolvedValue({ post: null });

    expect(await getPost("/anders/missing")).toBeNull();
  });
});
