import password from "models/password.js";

describe("models/password", () => {
  test("hash gera um hash bcrypt diferente da senha", async () => {
    const hash = await password.hash("senha123");

    expect(hash).not.toBe("senha123");
    expect(hash.startsWith("$2")).toBe(true);
    expect(hash.length).toBe(60);
  });

  test("compare retorna true para a senha correta", async () => {
    const hash = await password.hash("senha123");

    expect(await password.compare("senha123", hash)).toBe(true);
  });

  test("compare retorna false para uma senha incorreta", async () => {
    const hash = await password.hash("senha123");

    expect(await password.compare("outrasenha", hash)).toBe(false);
  });

  test("o PEPPER participa do hash: outro pepper não confere", async () => {
    const originalPepper = process.env.PEPPER;
    try {
      process.env.PEPPER = "pepper_a";
      const hash = await password.hash("senha123");

      process.env.PEPPER = "pepper_b";
      expect(await password.compare("senha123", hash)).toBe(false);

      process.env.PEPPER = "pepper_a";
      expect(await password.compare("senha123", hash)).toBe(true);
    } finally {
      process.env.PEPPER = originalPepper;
    }
  });

  test("em produção, PEPPER ausente derruba o hash em vez de degradar", async () => {
    const originalPepper = process.env.PEPPER;
    const originalNodeEnv = process.env.NODE_ENV;
    try {
      delete process.env.PEPPER;
      process.env.NODE_ENV = "production";

      await expect(password.hash("senha123")).rejects.toThrow(
        "PEPPER não configurado em produção.",
      );
    } finally {
      process.env.PEPPER = originalPepper;
      process.env.NODE_ENV = originalNodeEnv;
    }
  });
});
