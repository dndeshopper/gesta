const loginRes = await fetch("http://localhost:3000/login");
const html = await loginRes.text();
const cssPath =
  html.match(/href="(\/_next\/static\/css\/app\/layout\.css[^"]*)"/)?.[1] ??
  "/_next/static/css/app/layout.css";

const cssRes = await fetch(`http://localhost:3000${cssPath.split("\\")[0]}`);
const css = await cssRes.text();
console.log("CSS URL:", cssPath.split("\\")[0]);
console.log("CSS status:", cssRes.status, "size:", css.length);
console.log("Tailwind ok:", css.includes(".bg-background") && css.length > 50000);
