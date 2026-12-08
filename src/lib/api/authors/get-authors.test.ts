import { beforeEach, describe, expect, it, vi } from "vitest";

const wpQuery = vi.hoisted(() => vi.fn());
vi.mock("@/lib/wp/client", () => ({ wpQuery }));

import { getAuthor } from "./get-authors";

describe("getAuthor", () => {
  beforeEach(() => wpQuery.mockReset());

  it("returns the author", async () => {
    wpQuery.mockResolvedValue({
      user: { databaseId: 12, username: "anders", name: "Anders" },
    });

    expect(await getAuthor("anders")).toMatchObject({ username: "anders" });
  });

  it("returns nothing for cmadmin, the IT account, so its page is a 404", async () => {
    wpQuery.mockResolvedValue({
      user: { databaseId: 50, username: "cmadmin", name: "cmadmin" },
    });

    expect(await getAuthor("cmadmin")).toBeNull();
  });

  it("returns nothing when the author does not exist", async () => {
    wpQuery.mockResolvedValue({ user: null });

    expect(await getAuthor("nobody")).toBeNull();
  });
});
