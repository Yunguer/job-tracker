const { exec } = require("node:child_process");

const dots = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
let dotCount = 0;

function checkPostgres() {
  exec(
    "docker exec postgres-dev-jobtracker pg_isready --host localhost",
    handleReturn,
  );

  function handleReturn(error, stdout) {
    if (stdout.search("accepting connections") === -1) {
      dotCount = (dotCount + 1) % dots.length;
      process.stdout.write(
        `\r⏳ Aguardando o Postgres aceitar conexões ${dots[dotCount]} `,
      );
      setTimeout(checkPostgres, 200);
      return;
    }

    console.log("\n✅ Postgres está aceitando conexões.\n");
  }
}

checkPostgres();
