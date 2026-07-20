/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // arctic e as deps @oslojs são ESM-only; as rotas do Pages Router
  // compilam para CJS com node_modules externos — transpilar embute e
  // evita o ERR_REQUIRE_ESM.
  transpilePackages: [
    "arctic",
    "@oslojs/asn1",
    "@oslojs/binary",
    "@oslojs/crypto",
    "@oslojs/encoding",
    "@oslojs/jwt",
  ],
};

export default nextConfig;
