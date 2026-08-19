const API = "http://localhost:3000";

async function loadAll() {
  const res = await fetch(`${API}/products`);
  const products = await res.json();
  document.getElementById("list").innerHTML =
    products
      .map(
        (p) => `<li>${p.name} - $${p.price} <small>(ID: ${p.id})</small></li>`,
      )
      .join("") || "<li>No products</li>";
}

async function addProduct() {
  const name = document.getElementById("name").value;
  const price = document.getElementById("price").value;
  if (!name || !price) return alert("Enter name and price");

  await fetch(`${API}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, price: +price }),
  });

  document.getElementById("name").value = "";
  document.getElementById("price").value = "";
  loadAll();
}

async function searchProduct() {
  const id = document.getElementById("searchId").value;
  if (!id) return;

  const res = await fetch(`${API}/products/${id}`);
  const data = await res.json();
  document.getElementById("result").textContent = res.ok
    ? `Found: ${data.name} - $${data.price}`
    : "Not found";
}

loadAll();
