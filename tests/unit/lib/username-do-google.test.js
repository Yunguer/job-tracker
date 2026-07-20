import usernameDoGoogle from "lib/usernameDoGoogle.js";

describe("usernameDoGoogle", () => {
  test("usa o primeiro nome do Google", () => {
    expect(
      usernameDoGoogle({ given_name: "Yunguer", email: "yunguerd@gmail.com" }),
    ).toBe("Yunguer");
  });

  test("com nome composto, fica só a primeira palavra", () => {
    expect(
      usernameDoGoogle({ given_name: "Ana Paula", email: "ana@gmail.com" }),
    ).toBe("Ana");
  });

  test("apara espaços das pontas", () => {
    expect(
      usernameDoGoogle({ given_name: "  Bruno  ", email: "bruno@gmail.com" }),
    ).toBe("Bruno");
  });

  test("nome muito longo é cortado em 30 caracteres", () => {
    const resultado = usernameDoGoogle({
      given_name: "a".repeat(45),
      email: "longo@gmail.com",
    });
    expect(resultado).toHaveLength(30);
  });

  test("sem given_name, cai no prefixo do e-mail", () => {
    expect(usernameDoGoogle({ email: "yunguerd@gmail.com" })).toBe("yunguerd");
  });

  test("com given_name vazio, cai no prefixo do e-mail", () => {
    expect(
      usernameDoGoogle({ given_name: "   ", email: "vazio@gmail.com" }),
    ).toBe("vazio");
  });

  test("sem nada utilizável, devolve usuario", () => {
    expect(usernameDoGoogle({})).toBe("usuario");
  });
});
