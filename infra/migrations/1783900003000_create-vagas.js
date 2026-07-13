exports.up = (pgm) => {
  pgm.createTable("vagas", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    user_id: {
      type: "uuid",
      notNull: true,
      references: "users",
      onDelete: "cascade",
    },

    empresa: {
      type: "varchar(100)",
      notNull: true,
    },

    cargo: {
      type: "varchar(100)",
      notNull: true,
    },

    descricao: {
      type: "text",
    },

    // Link da vaga ou da empresa.
    link: {
      type: "varchar(2000)",
    },

    // Macro-status do card no board (coluna do kanban).
    etapa: {
      type: "varchar(20)",
      notNull: true,
      default: "interessado",
      check:
        "etapa IN ('interessado', 'aplicado', 'em_processo', 'oferta', 'encerrado')",
    },

    // Texto livre (ex.: "R$ 5-7k").
    salario: {
      type: "varchar(100)",
    },

    // Ex.: "Remoto", "Híbrido - São Paulo".
    local_modalidade: {
      type: "varchar(100)",
    },

    // Onde encontrou a vaga (ex.: "LinkedIn", "Gupy", indicação).
    origem: {
      type: "varchar(100)",
    },

    data_aplicacao: {
      type: "date",
    },

    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },

    updated_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });

  // Toda listagem é por usuário; Postgres não indexa FKs automaticamente.
  pgm.createIndex("vagas", "user_id");
};

exports.down = false;
