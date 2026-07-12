exports.up = (pgm) => {
  // Unicidade case-insensitive de verdade: a constraint UNIQUE de coluna é
  // case-sensitive, então uma corrida com cases diferentes ("Fulano"/"fulano")
  // passaria por ela. Os índices funcionais fecham essa janela no banco.
  pgm.createIndex("users", "LOWER(username)", {
    name: "users_username_lower_unique",
    unique: true,
  });
  pgm.createIndex("users", "LOWER(email)", {
    name: "users_email_lower_unique",
    unique: true,
  });

  // Postgres não indexa FKs automaticamente; sem isto, buscas de sessão por
  // usuário e o ON DELETE CASCADE fazem seq scan.
  pgm.createIndex("sessions", "user_id");

  // Flag de privilégio para endpoints administrativos (ex.: /migrations).
  pgm.addColumn("users", {
    admin: {
      type: "boolean",
      notNull: true,
      default: false,
    },
  });
};

exports.down = false;
