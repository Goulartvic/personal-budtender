import { describe, expect, it, vi } from "vitest";
import { startApi } from "./listen.js";

describe("startApi", () => {
  it("refuses to listen when the model key is missing", () => {
    const listen = vi.fn();
    expect(() => startApi({ env: {}, listen })).toThrow(/OPENAI_API_KEY/);
    expect(listen).not.toHaveBeenCalled();
  });

  it("listens on port 3000 when the key is present and PORT is unset", () => {
    const listen = vi.fn();
    startApi({ env: { OPENAI_API_KEY: "test-key" }, listen });
    expect(listen).toHaveBeenCalledWith(3000);
  });
});
