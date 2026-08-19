const http = require("http");
const fs = require("fs");
const path = require("path");

let products = [],
  nextId = 1;

function sendJSON(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => resolve(JSON.parse(body || "{}")));
  });
}

function serveFile(res, file) {
  const filePath = path.join(__dirname, "../public", file);
  fs.readFile(filePath, (err, data) => {
    if (err) return sendJSON(res, 404, { error: "Not found" });
    res.writeHead(200, {
      "Content-Type": file.endsWith(".html") ? "text/html" : "text/javascript",
    });
    res.end(data);
  });
}

function getProducts(req, res, url) {
  const { name, minPrice, maxPrice } = Object.fromEntries(url.searchParams);
  let result = products;
  if (name)
    result = result.filter((p) =>
      p.name.toLowerCase().includes(name.toLowerCase()),
    );
  if (minPrice) result = result.filter((p) => p.price >= +minPrice);
  if (maxPrice) result = result.filter((p) => p.price <= +maxPrice);
  sendJSON(res, 200, result);
}

async function createProduct(req, res) {
  const { name, price } = await parseBody(req);
  const product = { id: nextId++, name, price };
  products.push(product);
  sendJSON(res, 201, product);
}

function getProductById(req, res, url, match) {
  const product = products.find((p) => p.id == match[1]);
  product
    ? sendJSON(res, 200, product)
    : sendJSON(res, 404, { error: "Not found" });
}

const routes = [
  { method: "GET", pattern: /^\/products\/(\d+)$/, handler: getProductById },
  { method: "GET", pattern: /^\/products$/, handler: getProducts },
  { method: "POST", pattern: /^\/products$/, handler: createProduct },
];

async function router(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  console.log("Request URL", url);
  const { pathname } = url;

  if (pathname === "/") return serveFile(res, "index.html");
  if (pathname === "/client.js") return serveFile(res, "client.js");

  for (const route of routes) {
    const match = pathname.match(route.pattern);
    if (match && req.method === route.method)
      return route.handler(req, res, url, match);
  }

  sendJSON(res, 404, { error: "Route not found" });
}

http
  .createServer(router)
  .listen(3000, () => console.log("Server: http://localhost:3000"));
