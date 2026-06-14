const h = await (await fetch("http://localhost:3000/login")).text();
console.log("len", h.length);
console.log("style tags", (h.match(/<style/g) ?? []).length);
console.log(
  "css paths",
  [...h.matchAll(/static\/css\/[^"']+/g)].map((m) => m[0])
);
console.log("has bg-background", h.includes("bg-background"));
console.log("has stylesheet link", h.includes('rel="stylesheet"'));
