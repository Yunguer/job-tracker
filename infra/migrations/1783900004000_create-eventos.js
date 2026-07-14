exports.up = (pgm) => {
  pgm.createTable("eventos", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    vaga_id: {
      type: "uuid",
      notNull: true,
      references: "vagas",
      onDelete: "cascade",
    },

    // Ex.: "Teste técnico enviado", "Call com RH", "Movido para Oferta".
    titulo: {
      type: "varchar(100)",
      notNull: true,
    },

    nota: {
      type: "text",
    },

    // Quando o evento aconteceu (o usuário pode registrar retroativamente).
    data_evento: {
      type: "date",
      notNull: true,
      default: pgm.func("CURRENT_DATE"),
    },

    // true = gerado pelo sistema na mudança de etapa ("Movido para X").
    automatico: {
      type: "boolean",
      notNull: true,
      default: false,
    },

    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });

  // A timeline é sempre lida por vaga; Postgres não indexa FKs automaticamente.
  pgm.createIndex("eventos", "vaga_id");
};

exports.down = false;
