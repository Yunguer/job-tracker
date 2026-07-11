exports.up = (pgm) => {
  pgm.createTable("users", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    // Nome público de exibição (usado na UI e no cadastro).
    username: {
      type: "varchar(30)",
      notNull: true,
      unique: true,
    },

    // Padrão de tamanho para email (RFC 5321).
    email: {
      type: "varchar(254)",
      notNull: true,
      unique: true,
    },

    // Hash bcrypt (60 chars). Fica nulo para contas que entrarem só pelo Google (futuro).
    password: {
      type: "varchar(60)",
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
};

exports.down = false;
