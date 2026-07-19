import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

describe("GET /api/v1/oauth/google", () => {
  test("redireciona ao Google com state e PKCE", async () => {
    const response = await fetch("http://localhost:3000/api/v1/oauth/google", {
      redirect: "manual",
    });

    expect(response.status).toBe(302);

    const location = response.headers.get("location");
    expect(location).toContain("accounts.google.com");
    expect(location).toContain("client_id=");
    expect(location).toContain("state=");
    expect(location).toContain("code_challenge=");
    expect(location).toContain("scope=");

    const setCookie = response.headers.get("set-cookie");
    expect(setCookie).toContain("oauth_state");
    expect(setCookie).toContain("oauth_code_verifier");
  });

  test("POST responde 405", async () => {
    const response = await fetch("http://localhost:3000/api/v1/oauth/google", {
      method: "POST",
    });
    expect(response.status).toBe(405);
  });
});
