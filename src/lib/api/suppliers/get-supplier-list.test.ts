import { beforeEach, describe, expect, it, vi } from "vitest";

const getSuppliers = vi.hoisted(() => vi.fn());
vi.mock("./get-suppliers", () => ({ getSuppliers }));

import { getSupplierList } from "./get-supplier-list";

describe("getSupplierList", () => {
  beforeEach(() => getSuppliers.mockReset());

  it("asks for a page of 16 with the cursor and search", async () => {
    const page = { edges: [] };
    getSuppliers.mockResolvedValue(page);

    expect(await getSupplierList({ after: "c1", search: "vinunic" })).toBe(
      page,
    );
    expect(getSuppliers).toHaveBeenCalledWith({
      first: 16,
      after: "c1",
      search: "vinunic",
    });
  });

  it("sends an empty search when there is none", async () => {
    getSuppliers.mockResolvedValue({ edges: [] });

    await getSupplierList();

    expect(getSuppliers).toHaveBeenCalledWith({
      first: 16,
      after: undefined,
      search: "",
    });
  });
});
