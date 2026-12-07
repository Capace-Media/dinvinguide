import { NextRequest } from "next/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { backend, resetBackend } from "../../test-utils/backend-mocks";
import { TEST_ENV } from "../../test-utils/env";

vi.mock(
  "next/cache",
  async () => (await import("../../test-utils/backend-mocks")).nextCacheMock,
);
vi.mock(
  "next/headers",
  async () => (await import("../../test-utils/backend-mocks")).nextHeadersMock,
);
vi.mock(
  "next/navigation",
  async () =>
    (await import("../../test-utils/backend-mocks")).nextNavigationMock,
);
vi.mock(
  "@/lib/wp/client",
  async () => (await import("../../test-utils/backend-mocks")).wpClientMock,
);

function get(
  path: string,
  params: Record<string, string> = {},
  headers?: Record<string, string>,
) {
  const query = new URLSearchParams(params).toString();
  return new NextRequest(
    `https://site.test${path}${query ? `?${query}` : ""}`,
    {
      headers,
    },
  );
}

beforeEach(() => {
  resetBackend();
});

// What the route asked WordPress for. The mocked client returns null, so the
// route itself answers 502; only the variables matter here.
async function postsVariables(params: Record<string, string>) {
  const { GET } = await import("../../src/app/api/posts/route");
  resetBackend();
  await GET(get("/api/posts", params));
  const [call] = backend.wpQuery.mock.calls as unknown as unknown[][];
  return call?.[1];
}

describe("/api/posts input", () => {
  test("uses defaults when no params are given", async () => {
    expect(await postsVariables({})).toEqual({ first: 16 });
  });

  test("passes valid params on to WordPress", async () => {
    expect(
      await postsVariables({
        first: "20",
        after: "cursor-a",
        before: "cursor-b",
        search: "rioja",
        year: "2020",
        authorName: "fredrikschelin",
      }),
    ).toEqual({
      first: 20,
      after: "cursor-a",
      before: "cursor-b",
      search: "rioja",
      year: 2020,
      authorName: "fredrikschelin",
    });
  });

  test("caps first at 50", async () => {
    expect(await postsVariables({ first: "500" })).toEqual({ first: 50 });
  });

  test.each(["-5", "0", "1.5", "abc", ""])(
    "falls back to 16 for first=%j",
    async (first) => {
      expect(await postsVariables({ first })).toEqual({ first: 16 });
    },
  );

  test.each(["abc", "", "20.5", "-2020", "99999"])(
    "drops an invalid year=%j instead of sending NaN or 0",
    async (year) => {
      expect(await postsVariables({ year })).toEqual({ first: 16 });
    },
  );

  test("cuts search at 100 characters and ignores an empty search", async () => {
    expect(await postsVariables({ search: "x".repeat(250) })).toEqual({
      first: 16,
      search: "x".repeat(100),
    });
    expect(await postsVariables({ search: "" })).toEqual({ first: 16 });
  });
});

describe("/api/guides input", () => {
  async function guides(params: Record<string, string>) {
    const { GET } = await import("../../src/app/api/guides/route");
    resetBackend();
    const response = await GET(get("/api/guides", params));
    const [call] = backend.wpQuery.mock.calls as unknown as unknown[][];
    return { status: response.status, variables: call?.[1] };
  }

  const ATLAS_PARENT = "cG9zdDo0NzcyMQ==";
  const SCHOOL_PARENT = "cG9zdDo0Nzc0Mg==";

  test("asks for the first 16 children of the wine atlas page", async () => {
    const { variables } = await guides({ guide: "atlas" });
    expect(variables).toEqual({
      first: 16,
      parent: ATLAS_PARENT,
      after: undefined,
      search: undefined,
    });
  });

  test("uses the wine school page for the school guide", async () => {
    const { variables } = await guides({ guide: "school" });
    expect(variables).toMatchObject({ first: 16, parent: SCHOOL_PARENT });
  });

  test("passes the cursor on", async () => {
    const { variables } = await guides({ guide: "atlas", after: "cursor-a" });
    expect(variables).toMatchObject({ first: 16, after: "cursor-a" });
  });

  // WordPress ignores `parent` when it searches, so a search never reaches it.
  test("reads all children for a search instead of sending it", async () => {
    const { variables } = await guides({ guide: "school", search: "alsace" });
    expect(variables).toEqual({
      first: 100,
      parent: SCHOOL_PARENT,
      after: undefined,
      search: undefined,
    });
  });

  test("never sends an empty search, which makes WordPress drop the parent", async () => {
    const { variables } = await guides({ guide: "atlas", search: "" });
    expect(variables).toMatchObject({ first: 16, search: undefined });
  });

  test("ignores a page size sent by the client", async () => {
    const { variables } = await guides({ guide: "atlas", first: "5000" });
    expect(variables).toMatchObject({ first: 16, parent: ATLAS_PARENT });
  });

  // `parent` is the slug of a wine atlas page. A WordPress id is not one, so
  // the client still cannot point the route at another page.
  test("answers 400 for a WordPress id as parent, without asking WordPress", async () => {
    const { status, variables } = await guides({
      guide: "atlas",
      parent: SCHOOL_PARENT,
    });
    expect(status).toBe(400);
    expect(variables).toBeUndefined();
  });

  test.each<Record<string, string>>([
    {},
    { guide: "other" },
    { guide: ATLAS_PARENT },
  ])("answers 400 without asking WordPress for %j", async (params) => {
    const { status, variables } = await guides(params);
    expect(status).toBe(400);
    expect(variables).toBeUndefined();
  });
});

describe("/api/grapes input", () => {
  async function grapes(params: Record<string, string>) {
    const { GET } = await import("../../src/app/api/grapes/route");
    resetBackend();
    const response = await GET(get("/api/grapes", params));
    const [call] = backend.wpQuery.mock.calls as unknown as unknown[][];
    return { status: response.status, variables: call?.[1] };
  }

  test("asks for the first 16 grapes", async () => {
    const { variables } = await grapes({});
    expect(variables).toEqual({ first: 16, after: undefined, search: "" });
  });

  test("narrows to a grape type and passes the cursor on", async () => {
    const { variables } = await grapes({
      type: "bla-druvsorter",
      after: "cursor-a",
    });
    expect(variables).toMatchObject({
      id: "bla-druvsorter",
      first: 16,
      after: "cursor-a",
    });
  });

  test("passes a trimmed search on, and none when it is empty", async () => {
    expect((await grapes({ search: "  merlot " })).variables).toMatchObject({
      search: "merlot",
    });
    expect((await grapes({ search: "  " })).variables).toMatchObject({
      search: "",
    });
  });

  test("ignores a page size sent by the client", async () => {
    const { variables } = await grapes({ first: "5000" });
    expect(variables).toMatchObject({ first: 16 });
  });

  test("answers 400 without asking WordPress for a grape type that is not listed", async () => {
    const { status, variables } = await grapes({ type: "roda-druvsorter" });
    expect(status).toBe(400);
    expect(variables).toBeUndefined();
  });
});

describe("/api/recipes input", () => {
  async function recipes(params: Record<string, string>) {
    const { GET } = await import("../../src/app/api/recipes/route");
    resetBackend();
    const response = await GET(get("/api/recipes", params));
    const [call] = backend.wpQuery.mock.calls as unknown as unknown[][];
    return { status: response.status, variables: call?.[1] };
  }

  test("asks for the first 16 recipes", async () => {
    const { variables } = await recipes({});
    expect(variables).toEqual({ first: 16, after: undefined, search: "" });
  });

  test("reads a child category by its URI, with the cursor and search", async () => {
    const { variables } = await recipes({
      category: "frukost",
      main: "maltider",
      after: "cursor-a",
      search: "  ägg ",
    });
    expect(variables).toEqual({
      id: "/receptkategorier/maltider/frukost",
      first: 16,
      after: "cursor-a",
      search: "ägg",
    });
  });

  test("reads the recipes of a chef", async () => {
    const { variables } = await recipes({ chef: "magnus" });
    expect(variables).toMatchObject({ id: "magnus", first: 16 });
  });

  test("ignores a page size sent by the client", async () => {
    const { variables } = await recipes({ first: "5000" });
    expect(variables).toMatchObject({ first: 16 });
  });

  test.each([
    [{ category: "/receptkategorier/maltider/frukost" }],
    [{ chef: "../admin" }],
    [{ category: "frukost", main: "drycker" }],
    [{ category: "frukost", chef: "magnus" }],
    [{ main: "maltider" }],
  ])("answers 400 without asking WordPress for %j", async (params) => {
    const { status, variables } = await recipes(params);
    expect(status).toBe(400);
    expect(variables).toBeUndefined();
  });
});

describe("/api/drink-tips input", () => {
  async function drinkTips(params: Record<string, string>) {
    const { GET } = await import("../../src/app/api/drink-tips/route");
    resetBackend();
    const response = await GET(get("/api/drink-tips", params));
    const [call] = backend.wpQuery.mock.calls as unknown as unknown[][];
    return { status: response.status, variables: call?.[1] };
  }

  test("asks for the first 16 drink tips", async () => {
    const { variables } = await drinkTips({});
    expect(variables).toEqual({ first: 16, after: undefined, search: "" });
  });

  test("passes the cursor on and trims the search", async () => {
    const { variables } = await drinkTips({ after: "cursor-a", search: " x " });
    expect(variables).toEqual({ first: 16, after: "cursor-a", search: "x" });
  });

  test("ignores a page size sent by the client", async () => {
    const { variables } = await drinkTips({ first: "5000" });
    expect(variables).toMatchObject({ first: 16 });
  });

  test.each([[{ after: "" }], [{ after: "x".repeat(201) }]])(
    "answers 400 without asking WordPress for %j",
    async (params) => {
      const { status, variables } = await drinkTips(params);
      expect(status).toBe(400);
      expect(variables).toBeUndefined();
    },
  );
});

describe("/api/drinks input", () => {
  async function drinks(params: Record<string, string>) {
    const { GET } = await import("../../src/app/api/drinks/route");
    resetBackend();
    const response = await GET(get("/api/drinks", params));
    const [call] = backend.wpQuery.mock.calls as unknown as unknown[][];
    return { status: response.status, variables: call?.[1] };
  }

  test("asks for the first 16 drinks", async () => {
    const { variables } = await drinks({});
    expect(variables).toEqual({ first: 16, after: undefined, search: "" });
  });

  test("passes the cursor on and trims the search", async () => {
    const { variables } = await drinks({ after: "cursor-a", search: " x " });
    expect(variables).toEqual({ first: 16, after: "cursor-a", search: "x" });
  });

  test("ignores a page size sent by the client", async () => {
    const { variables } = await drinks({ first: "5000" });
    expect(variables).toMatchObject({ first: 16 });
  });

  test.each([[{ after: "" }], [{ after: "x".repeat(201) }]])(
    "answers 400 without asking WordPress for %j",
    async (params) => {
      const { status, variables } = await drinks(params);
      expect(status).toBe(400);
      expect(variables).toBeUndefined();
    },
  );
});

describe("/api/words input", () => {
  async function words(params: Record<string, string>) {
    const { GET } = await import("../../src/app/api/words/route");
    resetBackend();
    const response = await GET(get("/api/words", params));
    const [call] = backend.wpQuery.mock.calls as unknown as unknown[][];
    return { status: response.status, variables: call?.[1] };
  }

  test("asks for the words of the letter", async () => {
    const { variables } = await words({ letter: "a-3", after: "cursor-a" });
    expect(variables).toEqual({ id: "a-3", first: 100, after: "cursor-a" });
  });

  test("ignores a page size sent by the client", async () => {
    const { variables } = await words({ letter: "a", first: "5000" });
    expect(variables).toMatchObject({ first: 100 });
  });

  test.each([[{}], [{ letter: "rott-vin" }], [{ letter: "../a" }]])(
    "answers 400 without asking WordPress for %j",
    async (params) => {
      const { status, variables } = await words(params);
      expect(status).toBe(400);
      expect(variables).toBeUndefined();
    },
  );
});

describe("/api/suppliers input", () => {
  async function suppliers(params: Record<string, string>) {
    const { GET } = await import("../../src/app/api/suppliers/route");
    resetBackend();
    const response = await GET(get("/api/suppliers", params));
    const [call] = backend.wpQuery.mock.calls as unknown as unknown[][];
    return { status: response.status, variables: call?.[1] };
  }

  test("asks for the first 16 suppliers", async () => {
    const { variables } = await suppliers({});
    expect(variables).toEqual({ first: 16, after: undefined, search: "" });
  });

  test("passes the cursor on and trims the search", async () => {
    const { variables } = await suppliers({ after: "cursor-a", search: " x " });
    expect(variables).toEqual({ first: 16, after: "cursor-a", search: "x" });
  });

  test("ignores a page size sent by the client", async () => {
    const { variables } = await suppliers({ first: "5000" });
    expect(variables).toMatchObject({ first: 16 });
  });

  test.each([[{ after: "" }], [{ after: "x".repeat(201) }]])(
    "answers 400 without asking WordPress for %j",
    async (params) => {
      const { status, variables } = await suppliers(params);
      expect(status).toBe(400);
      expect(variables).toBeUndefined();
    },
  );
});

describe("/api/draft input", () => {
  const secret = { secret: TEST_ENV.PREVIEW_TOKEN };

  async function draft(params: Record<string, string>) {
    const { GET } = await import("../../src/app/api/draft/route");
    return GET(get("/api/draft", { ...secret, ...params }));
  }

  test.each([
    [{ type: "post", author: "anders", pid: "123" }, "/skribenter/anders/123"],
    [{ type: "recipe", pid: "123" }, "/recept/123"],
    [{ type: "dryck", pid: "rioja-reserva" }, "/drycker/rioja-reserva"],
    [{ type: "druva", pid: "merlot" }, "/druvor/merlot"],
    [{ type: "dryckestips", pid: "42" }, "/dryckestips/42"],
    [{ type: "page", pid: "om-oss" }, "/om-oss"],
    [{ type: "page", parent1: "skolor", pid: "grunder" }, "/vinskolan/grunder"],
    [
      { type: "page", parent1: "", parent2: "vinatlas", parent3: "", pid: "x" },
      "/vinatlas/x",
    ],
    [
      { type: "page", parent2: "vinatlas", parent3: "spanien", pid: "rioja" },
      "/vinatlas/spanien/rioja",
    ],
  ])("redirects %j to %s", async (params, destination) => {
    await draft(params);
    expect(backend.draftEnable).toHaveBeenCalledOnce();
    expect(backend.redirect).toHaveBeenCalledWith(destination);
  });

  test.each([
    [
      "a pid that would make a protocol-relative redirect",
      { pid: "/evil.com" },
    ],
    ["a pid with two leading slashes", { pid: "//evil.com" }],
    ["a pid with a path separator", { pid: "a/b" }],
    ["a pid with a backslash", { pid: "a\\b" }],
    ["a pid with a query string", { pid: "a?x=1" }],
    ["a pid with a fragment", { pid: "a#x" }],
    ["a pid with whitespace", { pid: "a b" }],
    ["a very long pid", { pid: "x".repeat(300) }],
    ["a missing pid", { pid: undefined }],
    ["an unknown type", { type: "nope" }],
    ["a missing type", { type: undefined }],
    ["a parent with a path separator", { parent2: "vinatlas", parent3: "a/b" }],
  ])("answers 400 for %s and does not redirect", async (_name, override) => {
    const params: Record<string, string> = { type: "page", pid: "ok" };
    for (const [key, value] of Object.entries(override)) {
      if (value === undefined) delete params[key];
      else params[key] = value;
    }
    const response = await draft(params);
    expect(response.status).toBe(400);
    expect(backend.draftEnable).not.toHaveBeenCalled();
    expect(backend.redirect).not.toHaveBeenCalled();
  });

  test("answers 400 for a post author with a path separator", async () => {
    const response = await draft({ type: "post", pid: "1", author: "a/b" });
    expect(response.status).toBe(400);
    expect(backend.redirect).not.toHaveBeenCalled();
  });
});

describe("/api/revalidate input", () => {
  const headers = { "x-revalidate-secret": TEST_ENV.REVALIDATION_SECRET_TOKEN };

  async function revalidate(params: Record<string, string>) {
    const { GET } = await import("../../src/app/api/revalidate/route");
    return GET(get("/api/revalidate", params, headers));
  }

  test.each([
    ["post", "post"],
    ["ads", "ads"],
    ["supplier", "supplier"],
  ])("path=%s refreshes the %s tag", async (path, tag) => {
    const response = await revalidate({ path });
    expect((await response.json()).revalidated).toBe(true);
    expect(backend.revalidateTag).toHaveBeenCalledWith(tag, "max");
  });

  test("path=/front-page refreshes the front page", async () => {
    await revalidate({ path: "/front-page" });
    expect(backend.revalidatePath).toHaveBeenCalledWith("/");
  });

  test("a literal path is revalidated", async () => {
    const response = await revalidate({ path: "/recept/pasta" });
    expect((await response.json()).revalidated).toBe(true);
    expect(backend.revalidatePath).toHaveBeenCalledWith("/recept/pasta");
  });

  test("a word that is not a known tag still refreshes collections but is not passed to revalidatePath", async () => {
    const response = await revalidate({ path: "something-new" });
    expect((await response.json()).revalidated).toBe(true);
    expect(backend.revalidateTag).toHaveBeenCalledWith("collections", "max");
    expect(backend.revalidatePath).not.toHaveBeenCalled();
  });

  test.each([
    ["a dynamic route pattern", "/recept/[slug]"],
    ["a catch-all pattern", "/[...slug]"],
    ["a path over 1024 characters", `/${"a".repeat(1100)}`],
  ])("rejects %s with 400 and revalidates nothing", async (_name, path) => {
    const response = await revalidate({ path });
    expect(response.status).toBe(400);
    expect((await response.json()).revalidated).toBe(false);
    expect(backend.revalidateTag).not.toHaveBeenCalled();
    expect(backend.revalidatePath).not.toHaveBeenCalled();
  });

  test.each(["", "   "])(
    "reports a missing path for path=%j and revalidates nothing",
    async (path) => {
      const response = await revalidate({ path });
      expect((await response.json()).message).toBe(
        "Missing path to revalidate",
      );
      expect(backend.revalidateTag).not.toHaveBeenCalled();
      expect(backend.revalidatePath).not.toHaveBeenCalled();
    },
  );
});
