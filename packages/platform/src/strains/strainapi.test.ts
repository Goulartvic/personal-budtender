import { describe, expect, it } from "vitest";
import { strainApiReference } from "./strainapi.js";

function json(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

function searchPage(
  page: number,
  totalPages: number,
  hits: { slug: string; name: string; url: string | null }[],
) {
  return {
    data: hits,
    pagination: { page, per_page: 100, total: totalPages, total_pages: totalPages },
  };
}

describe("strainApiReference", () => {
  it("includes a matching name from a page after the twentieth", async () => {
    const requested: number[] = [];
    const fetchImpl: typeof fetch = async (input) => {
      const page = Number(new URL(String(input)).searchParams.get("page"));
      requested.push(page);
      const hits =
        page === 21
          ? [{ slug: "late-blue", name: "Blue Dream", url: "https://www.strainapi.com/late-blue/" }]
          : [{ slug: `other-${page}`, name: "Other Cultivar", url: null }];
      return json(searchPage(page, 21, hits));
    };

    const result = await strainApiReference(fetchImpl).searchStrains("Blue Dream");

    expect(result).toMatchObject({
      status: "hit",
      value: expect.arrayContaining([
        { slug: "late-blue", name: "Blue Dream", url: "https://www.strainapi.com/late-blue/" },
      ]),
    });
    expect(requested).toContain(21);
    expect(requested).not.toContain(22);
  });

  it("stops when a later page does not advance", async () => {
    const requested: number[] = [];
    const fetchImpl: typeof fetch = async (input) => {
      requested.push(Number(new URL(String(input)).searchParams.get("page")));
      return json(searchPage(1, 80, [{ slug: "stuck", name: "Stuck Cultivar", url: null }]));
    };

    const result = await strainApiReference(fetchImpl).searchStrains("Stuck");

    expect(result).toEqual({
      status: "hit",
      value: [{ slug: "stuck", name: "Stuck Cultivar", url: null }],
    });
    expect(requested).toEqual([1, 2]);
  });

  it("leaves an Effect off the loaded strain record", async () => {
    const fetchImpl: typeof fetch = async () =>
      json({
        data: {
          slug: "blue-dream",
          name: "Blue Dream",
          url: "https://www.strainapi.com/blue-dream/",
          thc: { min: 17, max: 24 },
          effects: { mental: ["Happy"], body: ["Relaxed"] },
          evidence: { thc: "supported" },
        },
      });

    const loaded = await strainApiReference(fetchImpl).loadStrain("blue-dream");

    expect(loaded).toMatchObject({
      status: "hit",
      value: {
        slug: "blue-dream",
        name: "Blue Dream",
        thc: { min: 17, max: 24 },
      },
    });
    expect(loaded).not.toHaveProperty("value.effects");
    expect(JSON.stringify(loaded)).not.toContain("Happy");
    expect(JSON.stringify(loaded)).not.toContain("Relaxed");
  });
});
