import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

function dataLocalISO(diasAtras) {
  const data = new Date();
  data.setDate(data.getDate() - diasAtras);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

describe("GET /", () => {
  describe("Visitante anônimo", () => {
    test("é redirecionado para o login", async () => {
      const response = await fetch("http://localhost:3000/", {
        redirect: "manual",
      });

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("/login");
    });

    test("com cookie de sessão inválido, também é redirecionado", async () => {
      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: "session_id=token-invalido" },
        redirect: "manual",
      });

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("/login");
    });
  });

  describe("Usuário autenticado", () => {
    test("vê o board com as 5 colunas, seu nome e o botão de sair", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "ColunaCorp",
        cargo: "Dev",
      });

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);

      const html = await response.text();
      expect(html).toContain("Interessado");
      expect(html).toContain("Aplicado");
      expect(html).toContain("Em processo");
      expect(html).toContain("Oferta");
      expect(html).toContain("Encerrado");
      expect(html).toContain(createdUser.username);
      expect(html).toContain("Sair");
    });

    test("sem vagas, vê o estado vazio das colunas", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain("Sua primeira vaga começa aqui.");
    });

    test("vê o toggle de tema e o script anti-flash", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain('aria-label="Alternar tema"');
      expect(html).toContain('localStorage.getItem("tema")');
    });

    test("vê a barra de abas de etapa para telas pequenas", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "AbasCorp",
        cargo: "Dev",
      });

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain('role="tablist"');
      expect(html).toContain('aria-selected="true"');
    });

    test("vê o menu da conta no cabeçalho", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain('aria-label="Abrir menu da conta"');
      expect(html).toContain(createdUser.username);
    });
  });

  describe("Usuário autenticado com vagas", () => {
    test("vê os cards das suas vagas no board", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "Acme",
        cargo: "Dev Backend",
        etapa: "aplicado",
      });
      await orchestrator.createVaga(createdUser.id, {
        empresa: "Globex",
        cargo: "Dev Frontend",
      });

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);

      const html = await response.text();
      expect(html).toContain("Acme");
      expect(html).toContain("Dev Backend");
      expect(html).toContain("Globex");
      expect(html).toContain("Dev Frontend");
    });

    test("não vê vagas de outros usuários", async () => {
      const outroUser = await orchestrator.createUser();
      await orchestrator.createVaga(outroUser.id, {
        empresa: "EmpresaAlheia",
        cargo: "Cargo Alheio",
      });

      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).not.toContain("EmpresaAlheia");
    });

    test("vê o badge de dias desde a aplicação", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "HojeCorp",
        cargo: "Dev",
        data_aplicacao: dataLocalISO(0),
      });
      await orchestrator.createVaga(createdUser.id, {
        empresa: "TresDiasCorp",
        cargo: "Dev",
        data_aplicacao: dataLocalISO(3),
      });

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain("Aplicada hoje");
      expect(html).toContain("Aplicada há 3 dias");
    });

    test("vê o botão de nova vaga no cabeçalho", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain("Nova vaga");
    });

    test("vê o menu de mover etapa em cada card", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "MenuCorp",
        cargo: "Dev",
      });

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain('aria-haspopup="menu"');
    });

    test("cada card linka para a página de detalhe", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      const vagaCriada = await orchestrator.createVaga(createdUser.id, {
        empresa: "LinkCorp",
        cargo: "Dev",
      });

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain(`href="/vagas/${vagaCriada.id}"`);
    });

    test("cada card carrega a lombada na cor da etapa", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "LombadaCorp",
        cargo: "Dev",
        etapa: "aplicado",
      });

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain("border-left-color:var(--etapa-aplicado)");
    });

    test("cada coluna vazia mostra o próprio convite", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "SoUmaCorp",
        cargo: "Dev",
        etapa: "aplicado",
      });

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain("Nada em Interessado ainda.");
    });

    test("cada card é arrastável", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "ArrastaCorp",
        cargo: "Dev",
      });

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain('draggable="true"');
    });

    test("não vaza campos que o board não usa", async () => {
      const createdUser = await orchestrator.createUser();
      const sessionObject = await orchestrator.createSession(createdUser.id);
      await orchestrator.createVaga(createdUser.id, {
        empresa: "VazamentoCorp",
        cargo: "Dev",
        descricao: "SegredoQueNaoVaza",
      });

      const response = await fetch("http://localhost:3000/", {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      const html = await response.text();
      expect(html).toContain("VazamentoCorp");
      expect(html).not.toContain("SegredoQueNaoVaza");
    });
  });
});
