import montaSitemap from "lib/sitemap.js";

export async function getServerSideProps({ res }) {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.write(montaSitemap());
  res.end();
  return { props: {} };
}

export default function Sitemap() {
  return null;
}
