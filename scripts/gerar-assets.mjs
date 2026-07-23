import sharp from "sharp";
import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Gera favicons, ícones e o banner de compartilhamento a partir de SVGs
// desenhados em memória. Roda sob demanda (npm run assets:gerar), NÃO no build.
// As cores espelham styles/globals.css — mudar aqui e re-rodar regenera tudo.
const ACENTO = "#5B54E6";
const FUNDO = "#FBFBFC";
const BRANCO = "#FFFFFF";
const ETAPAS = ["#8b5cf6", "#3b82f6", "#f59e0b", "#10b981"];

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(raiz, "public");

// Marca: quadrado arredondado no acento com três barras brancas de alturas
// diferentes (lê como um kanban mesmo a 16px). viewBox 100x100.
function svgMarca() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <rect width="100" height="100" rx="22" fill="${ACENTO}"/>
  <rect x="26" y="30" width="12" height="40" rx="3" fill="${BRANCO}"/>
  <rect x="44" y="22" width="12" height="48" rx="3" fill="${BRANCO}"/>
  <rect x="62" y="42" width="12" height="28" rx="3" fill="${BRANCO}"/>
</svg>`;
}

// Banner 1200x630: fundo do app, a marca ampliada à esquerda e as barras das
// etapas nas cores reais à direita. Sem texto (o título vem da rede ao lado).
function svgBanner() {
  const barras = ETAPAS.map((cor, i) => {
    const x = 640 + i * 130;
    const altura = [220, 300, 180, 260][i];
    const y = 315 + (300 - altura) / 2;
    return `<rect x="${x}" y="${y}" width="90" height="${altura}" rx="14" fill="${cor}"/>`;
  }).join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <rect width="1200" height="630" fill="${FUNDO}"/>
  <g transform="translate(140 195) scale(2.4)">
    <rect width="100" height="100" rx="22" fill="${ACENTO}"/>
    <rect x="26" y="30" width="12" height="40" rx="3" fill="${BRANCO}"/>
    <rect x="44" y="22" width="12" height="48" rx="3" fill="${BRANCO}"/>
    <rect x="62" y="42" width="12" height="28" rx="3" fill="${BRANCO}"/>
  </g>
  ${barras}
</svg>`;
}

// ICO é só um cabeçalho de 22 bytes em volta de um PNG. Monta o cabeçalho na
// mão para um único ícone 32x32 — evita mais uma dependência.
function empacotaIco(pngBuffer, lado) {
  const cabecalho = Buffer.alloc(6);
  cabecalho.writeUInt16LE(0, 0); // reservado
  cabecalho.writeUInt16LE(1, 2); // tipo: ícone
  cabecalho.writeUInt16LE(1, 4); // quantidade

  const entrada = Buffer.alloc(16);
  entrada.writeUInt8(lado % 256, 0); // largura (0 = 256)
  entrada.writeUInt8(lado % 256, 1); // altura
  entrada.writeUInt8(0, 2); // paleta
  entrada.writeUInt8(0, 3); // reservado
  entrada.writeUInt16LE(1, 4); // planos
  entrada.writeUInt16LE(32, 6); // bits por pixel
  entrada.writeUInt32LE(pngBuffer.length, 8); // tamanho da imagem
  entrada.writeUInt32LE(22, 12); // offset (6 + 16)

  return Buffer.concat([cabecalho, entrada, pngBuffer]);
}

async function main() {
  await mkdir(publicDir, { recursive: true });

  const marca = Buffer.from(svgMarca());
  const banner = Buffer.from(svgBanner());

  // Favicon vetorial
  await writeFile(join(publicDir, "icone.svg"), svgMarca());

  // PNGs quadrados a partir da marca
  const png = (lado) => sharp(marca).resize(lado, lado).png().toBuffer();

  await writeFile(join(publicDir, "apple-touch-icon.png"), await png(180));
  await writeFile(join(publicDir, "icone-192.png"), await png(192));
  await writeFile(join(publicDir, "icone-512.png"), await png(512));

  // favicon.ico (32x32)
  const png32 = await png(32);
  await writeFile(join(publicDir, "favicon.ico"), empacotaIco(png32, 32));

  // Banner de compartilhamento
  await writeFile(
    join(publicDir, "og.png"),
    await sharp(banner).resize(1200, 630).png().toBuffer(),
  );

  // Manifest do PWA
  const manifest = {
    name: "Job Tracker",
    short_name: "Job Tracker",
    description: "Acompanhe suas candidaturas de emprego em um quadro kanban.",
    start_url: "/",
    display: "standalone",
    background_color: FUNDO,
    theme_color: ACENTO,
    icons: [
      { src: "/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
  await writeFile(
    join(publicDir, "site.webmanifest"),
    JSON.stringify(manifest, null, 2) + "\n",
  );

  console.log("Assets gerados em public/");
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
