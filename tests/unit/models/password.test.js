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
});
