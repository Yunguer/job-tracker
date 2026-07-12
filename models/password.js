import bcryptjs from "bcryptjs";

// Hash de senha com bcrypt + PEPPER (segredo do servidor somado à senha antes do hash).
// Menos rounds fora de produção para os testes rodarem rápido.
async function hash(password) {
  const rounds = getNumberOfRounds();
  return await bcryptjs.hash(addPepper(password), rounds);
}

async function compare(providedPassword, storedHash) {
  return await bcryptjs.compare(addPepper(providedPassword), storedHash);
}

function addPepper(password) {
  const pepper = process.env.PEPPER;
  if (!pepper && process.env.NODE_ENV === "production") {
    // Sem pepper em produção os hashes nasceriam desprotegidos em silêncio,
    // e configurar o PEPPER depois invalidaria todas as contas existentes.
    throw new Error("PEPPER não configurado em produção.");
  }
  return password + (pepper || "");
}

function getNumberOfRounds() {
  return process.env.NODE_ENV === "production" ? 14 : 1;
}

const password = {
  hash,
  compare,
};

export default password;
