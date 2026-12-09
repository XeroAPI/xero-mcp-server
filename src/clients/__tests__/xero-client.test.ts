import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("axios", async (importOriginal) => {
  const actual = await importOriginal<typeof import("axios")>();
  const post = vi.fn();
  const get = vi.fn();
  return { ...actual, default: { ...actual.default, post, get } };
});

describe("client credentials token request", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.XERO_CLIENT_ID = "id";
    process.env.XERO_CLIENT_SECRET = "secret";
    delete process.env.XERO_CLIENT_BEARER_TOKEN;
    process.env.XERO_SCOPES = "accounting.transactions";
  });

  it("sets a timeout on the token and connections requests", async () => {
    const axios = (await import("axios")).default;
    vi.mocked(axios.post).mockResolvedValue({
      data: { access_token: "t", expires_in: 1800 },
    });
    vi.mocked(axios.get).mockResolvedValue({ data: [{ tenantId: "tenant" }] });

    const { xeroClient } = await import("../xero-client.js");
    await xeroClient.getClientCredentialsToken();

    const postConfig = vi.mocked(axios.post).mock.calls[0][2];
    const getConfig = vi.mocked(axios.get).mock.calls[0][1];
    expect(postConfig?.timeout).toBeGreaterThan(0);
    expect(getConfig?.timeout).toBeGreaterThan(0);
  });
});
