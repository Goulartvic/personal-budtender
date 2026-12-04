import { describe, expect, it, vi } from "vitest";
import { startApi } from "./listen.js";

describe("startApi", () => {
  it("refuses to listen when the OpenAI key is missing", () => {
    const listen = vi.fn();
    const env = { DEEPINFRA_API_KEY: "deepinfra-key" };
    expect(() => startApi({ env, listen })).toThrow(/OPENAI_API_KEY/);
    expect(listen).not.toHaveBeenCalled();
  });

  it("listens on port 3000 when the OpenAI key is present and PORT is unset", () => {
    const listen = vi.fn();
    startApi({ env: { OPENAI_API_KEY: "test-key" }, listen });
    expect(listen).toHaveBeenCalledWith(3000);
  });

  it("requires the DeepInfra key when that host is selected", () => {
    const listen = vi.fn();
    const env = { MODEL_PROVIDER: "deepinfra", OPENAI_API_KEY: "openai-key" };
    expect(() => startApi({ env, listen })).toThrow(/DEEPINFRA_API_KEY/);
    expect(listen).not.toHaveBeenCalled();

    startApi({ env: { MODEL_PROVIDER: "deepinfra", DEEPINFRA_API_KEY: "test-key" }, listen });
    expect(listen).toHaveBeenCalledWith(3000);
  });

  it("refuses an unknown model provider", () => {
    const listen = vi.fn();
    const env = { MODEL_PROVIDER: "deepseek", OPENAI_API_KEY: "openai-key", DEEPINFRA_API_KEY: "deepinfra-key" };
    expect(() => startApi({ env, listen })).toThrow(/MODEL_PROVIDER/);
    expect(listen).not.toHaveBeenCalled();
  });
});
