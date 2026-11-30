import { describe, expect, it } from "vitest";
import { fixtureStrainReference, type FixtureStrain } from "./fixture.js";
import { matchStrain } from "./match.js";
import type { StrainReferenceProvider } from "./provider.js";

const GG4_URL = "https://www.strainapi.com/gg4/";
const BLUE_DREAM_URL = "https://www.strainapi.com/blue-dream/";
const MUHA_URL = "https://www.strainapi.com/blue-dream-muha/";

const named: FixtureStrain[] = [
  {
    slug: "gg4",
    name: "GG4",
    url: GG4_URL,
    thc: { min: 25, max: 30 },
    evidence: { thc: "supported" },
  },
  { slug: "blue-dream-muha", name: "Blue Dream Muha", url: MUHA_URL },
  {
    slug: "blue-dream",
    name: "Blue Dream",
    url: BLUE_DREAM_URL,
    lineage: "Blueberry × Haze",
    evidence: { lineage: "supported" },
  },
];

function recording(provider: StrainReferenceProvider) {
  const searches: string[] = [];
  const loads: string[] = [];
  const wrapped: StrainReferenceProvider = {
    async searchStrains(query) {
      searches.push(query);
      return provider.searchStrains(query);
    },
    async loadStrain(slug) {
      loads.push(slug);
      return provider.loadStrain(slug);
    },
  };
  return { provider: wrapped, searches, loads };
}

describe("matchStrain", () => {
  it("confirms the one record with the same name after case, whitespace, and punctuation are normalized", async () => {
    const { provider, loads } = recording(fixtureStrainReference(named));

    const gg4 = await matchStrain("GG#4", provider);
    const spaced = await matchStrain("  blue   dream ", provider);
    const muha = await matchStrain("Blue Dream Muha", provider);
    const dream = await matchStrain("Blue Dream", provider);

    expect(gg4).toEqual({
      status: "confirmed",
      record: {
        slug: "gg4",
        strainName: "GG4",
        url: GG4_URL,
        thc: { min: 25, max: 30, evidence: "supported" },
      },
    });
    expect(spaced).toMatchObject({ status: "confirmed", record: { slug: "blue-dream", strainName: "Blue Dream" } });
    expect(muha).toMatchObject({ status: "confirmed", record: { slug: "blue-dream-muha", strainName: "Blue Dream Muha" } });
    expect(dream).toMatchObject({ status: "confirmed", record: { slug: "blue-dream" } });
    expect(dream).not.toMatchObject({ record: { slug: "blue-dream-muha" } });
    expect(loads).toEqual(["gg4", "blue-dream", "blue-dream-muha", "blue-dream"]);

    const tied = fixtureStrainReference([
      { slug: "blue-dream-buds", name: "Blue Dream", url: "https://www.strainapi.com/blue-dream-buds/" },
      { slug: "blue-dream", name: "Blue Dream", url: BLUE_DREAM_URL },
    ]);
    expect(await matchStrain("blue dream", tied)).toEqual({
      status: "possible",
      records: [
        { slug: "blue-dream", strainName: "Blue Dream", url: BLUE_DREAM_URL },
        { slug: "blue-dream-buds", strainName: "Blue Dream", url: "https://www.strainapi.com/blue-dream-buds/" },
      ],
    });
  });

  it("returns none when the completed lookup does not have that name", async () => {
    const { provider, loads } = recording(fixtureStrainReference(named));

    expect(await matchStrain("Pink Kush", provider)).toEqual({ status: "none" });
    expect(await matchStrain("Blu Dream", provider)).toEqual({ status: "none" });
    expect(await matchStrain("Dream", provider)).toEqual({ status: "none" });
    expect(await matchStrain("Wedding Cake", fixtureStrainReference([]))).toEqual({ status: "none" });
    expect(loads).toEqual([]);
  });

  it("returns unavailable and does not confirm when the provider throws", async () => {
    const searchFails = fixtureStrainReference(named, { failSearch: true });
    const detailFails = fixtureStrainReference(named, { failDetail: true });

    expect(await matchStrain("Blue Dream", searchFails)).toEqual({ status: "unavailable" });
    expect(await matchStrain("GG#4", detailFails)).toEqual({ status: "unavailable" });
  });
});
