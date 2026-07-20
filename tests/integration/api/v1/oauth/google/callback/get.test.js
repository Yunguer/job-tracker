import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

describe("GET /api/v1/oauth/google/callback", () => {
  test("sem parâmetros, volta ao login com erro", async () => {
    const response = await fetch(
      "http://localhost:3000/api/v1/oauth/google/callback",
      { redirect: "manual" },
    );

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/login?erro=oauth");
  });

  test("com state divergente do cookie, volta ao login com erro", async () => {
    const response = await fetch(
      "http://localhost:3000/api/v1/oauth/google/callback?code=abc&state=xyz",
      {
        headers: { Cookie: "oauth_state=outro; oauth_code_verifier=v" },
        redirect: "manual",
      },
    );

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/login?erro=oauth");
  });

  test("com code inválido, volta ao login com erro", async () => {
    const response = await fetch(
      "http://localhost:3000/api/v1/oauth/google/callback?code=abc&state=igual",
      {
        headers: { Cookie: "oauth_state=igual; oauth_code_verifier=v" },
        redirect: "manual",
      },
    );

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/login?erro=oauth");
  });
});
