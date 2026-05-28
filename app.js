const defaultFruits = [
  {
    id: "apple",
    name: "Fresh Apple",
    price: 3.5,
    unit: "kg",
    image:
      "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=700&q=80",
    description: "Crisp and sweet apples for healthy snacking.",
  },
  {
    id: "banana",
    name: "Ripe Banana",
    price: 2.2,
    unit: "dozen",
    image:
      "https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=700&q=80",
    description: "Energy-packed bananas, perfect for smoothies.",
  },
  {
    id: "orange",
    name: "Juicy Orange",
    price: 4.0,
    unit: "kg",
    image:
      "https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=700&q=80",
    description: "Vitamin-C rich oranges with refreshing flavor.",
  },
  {
    id: "pineapple",
    name: "Golden Pineapple",
    price: 5.0,
    unit: "piece",
    image:
      "https://images.unsplash.com/photo-1589820296156-2454bb8a6ad1?auto=format&fit=crop&w=700&q=80",
    description: "Tropical pineapple with sweet, tangy taste.",
  },
  {
    id: "grapes",
    name: "Premium Grapes",
    price: 4.8,
    unit: "kg",
    image:
      "https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=700&q=80",
    description: "Seedless grapes, perfect for desserts and salads.",
  },
  {
    id: "watermelon",
    name: "Summer Watermelon",
    price: 6.5,
    unit: "piece",
    image:
      "https://images.unsplash.com/photo-1563114773-84221bd62daa?auto=format&fit=crop&w=700&q=80",
    description: "Hydrating and delicious watermelon for hot days.",
  },
];

const ADMIN_PASSWORD = "fruitadmin123";
let pendingImageData = "";

function getFruits() {
  const stored = JSON.parse(localStorage.getItem("fruitInventory") || "null");
  if (Array.isArray(stored) && stored.length) return stored;
  localStorage.setItem("fruitInventory", JSON.stringify(defaultFruits));
  return [...defaultFruits];
}

function saveFruits(fruits) {
  localStorage.setItem("fruitInventory", JSON.stringify(fruits));
}

function getOrders() {
  return JSON.parse(localStorage.getItem("fruitOrders") || "[]");
}

function saveOrders(orders) {
  localStorage.setItem("fruitOrders", JSON.stringify(orders));
}

function isAdminAuthenticated() {
  return localStorage.getItem("adminAuthenticated") === "true";
}

function getCart() {
  return JSON.parse(localStorage.getItem("fruitCart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("fruitCart", JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(fruitId) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === fruitId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: fruitId, qty: 1 });
  }
  saveCart(cart);
  showNotice("Item added to cart.");
}

function updateQuantity(fruitId, amount) {
  let cart = getCart();
  cart = cart
    .map((item) => {
      if (item.id === fruitId) {
        return { ...item, qty: item.qty + amount };
      }
      return item;
    })
    .filter((item) => item.qty > 0);
  saveCart(cart);
  renderCartPage();
}

function removeFromCart(fruitId) {
  const cart = getCart().filter((item) => item.id !== fruitId);
  saveCart(cart);
  renderCartPage();
}

function cartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function updateCartBadge() {
  const badge = document.querySelectorAll("[data-cart-count]");
  badge.forEach((el) => {
    el.textContent = cartCount();
  });
}

function currency(value) {
  return `GH₵${value.toFixed(2)}`;
}

function fruitById(id) {
  return getFruits().find((fruit) => fruit.id === id);
}

function renderFeaturedFruits() {
  const container = document.getElementById("featured-fruits");
  if (!container) return;

  container.innerHTML = getFruits()
    .slice(0, 3)
    .map(
      (fruit) => `
      <article class="fruit-card">
        <img src="${fruit.image}" alt="${fruit.name}" />
        <div class="content">
          <h3>${fruit.name}</h3>
          <p>${fruit.description}</p>
          <p class="price">${currency(fruit.price)} / ${fruit.unit}</p>
          <button class="btn btn-primary" onclick="addToCart('${fruit.id}')">Add to Cart</button>
        </div>
      </article>
    `
    )
    .join("");
}

function renderAllFruits() {
  const container = document.getElementById("all-fruits");
  const searchInput = document.getElementById("fruit-search");
  const emptyState = document.getElementById("fruit-empty-state");
  if (!container) return;

  const query = (searchInput?.value || "").trim().toLowerCase();
  const filtered = getFruits().filter((fruit) =>
    fruit.name.toLowerCase().includes(query)
  );

  container.innerHTML = filtered
    .map(
      (fruit) => `
      <article class="fruit-card">
        <img src="${fruit.image}" alt="${fruit.name}" />
        <div class="content">
          <h3>${fruit.name}</h3>
          <p>${fruit.description}</p>
          <p class="price">${currency(fruit.price)} / ${fruit.unit}</p>
          <button class="btn btn-primary" onclick="addToCart('${fruit.id}')">Add to Cart</button>
        </div>
      </article>
    `
    )
    .join("");

  if (emptyState) {
    emptyState.hidden = filtered.length > 0;
  }
}

function renderCartPage() {
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!container || !totalEl) return;

  const cart = getCart();
  if (!cart.length) {
    container.innerHTML = `<p>Your cart is empty. Visit the fruits page to add items.</p>`;
    totalEl.textContent = currency(0);
    return;
  }

  let total = 0;
  container.innerHTML = cart
    .map((item) => {
      const fruit = fruitById(item.id);
      if (!fruit) return "";
      const itemTotal = fruit.price * item.qty;
      total += itemTotal;
      return `
        <div class="cart-item">
          <img src="${fruit.image}" alt="${fruit.name}" />
          <div>
            <h3>${fruit.name}</h3>
            <p>${currency(fruit.price)} / ${fruit.unit}</p>
            <div class="qty-control">
              <button class="btn btn-secondary" onclick="updateQuantity('${fruit.id}', -1)">-</button>
              <span>Qty: ${item.qty}</span>
              <button class="btn btn-secondary" onclick="updateQuantity('${fruit.id}', 1)">+</button>
              <button class="btn btn-primary" onclick="removeFromCart('${fruit.id}')">Remove</button>
            </div>
          </div>
          <strong>${currency(itemTotal)}</strong>
        </div>
      `;
    })
    .join("");

  totalEl.textContent = currency(total);
}

function cartTotal() {
  return getCart().reduce((sum, item) => {
    const fruit = fruitById(item.id);
    if (!fruit) return sum;
    return sum + fruit.price * item.qty;
  }, 0);
}

function handleCheckoutForm() {
  const form = document.getElementById("checkout-form");
  const totalEl = document.getElementById("checkout-total");
  if (!form || !totalEl) return;

  totalEl.textContent = currency(cartTotal());

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const cart = getCart();
    if (!cart.length) {
      showNotice("Your cart is empty. Add fruits before checkout.");
      return;
    }

    const order = {
      id: `ORD-${Date.now()}`,
      date: new Date().toISOString(),
      customer: form.elements.namedItem("full-name").value.trim(),
      phone: form.elements.namedItem("phone").value.trim(),
      address: form.elements.namedItem("address").value.trim(),
      payment: form.elements.namedItem("payment").value,
      total: cartTotal(),
      items: cart
        .map((item) => {
          const fruit = fruitById(item.id);
          if (!fruit) return null;
          return {
            id: fruit.id,
            name: fruit.name,
            qty: item.qty,
            unitPrice: fruit.price,
            lineTotal: fruit.price * item.qty,
          };
        })
        .filter(Boolean),
    };

    const orders = getOrders();
    orders.unshift(order);
    saveOrders(orders);
    localStorage.removeItem("fruitCart");
    updateCartBadge();
    totalEl.textContent = currency(0);
    form.reset();
    showNotice("Order placed successfully. Thank you for shopping with us.");
  });
}

function handleFruitSearch() {
  const input = document.getElementById("fruit-search");
  if (!input) return;
  input.addEventListener("input", renderAllFruits);
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function renderAdminTable() {
  const body = document.getElementById("admin-fruits-body");
  if (!body) return;

  body.innerHTML = getFruits()
    .map(
      (fruit) => `
      <tr>
        <td>${fruit.name}</td>
        <td>${currency(fruit.price)}</td>
        <td>${fruit.unit}</td>
        <td>
          <button class="btn btn-secondary" onclick="loadFruitToForm('${fruit.id}')">Edit</button>
          <button class="btn btn-primary" onclick="deleteFruit('${fruit.id}')">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");
}

function setupAdminGate() {
  const loginSection = document.getElementById("admin-login-section");
  const panelSection = document.getElementById("admin-panel-section");
  const loginForm = document.getElementById("admin-login-form");
  const logoutBtn = document.getElementById("admin-logout");
  if (!loginSection || !panelSection) return;

  const toggleAdminView = () => {
    if (isAdminAuthenticated()) {
      loginSection.hidden = true;
      panelSection.hidden = false;
      renderAdminTable();
    } else {
      loginSection.hidden = false;
      panelSection.hidden = true;
    }
  };

  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const passwordInput = loginForm.elements.namedItem("admin-password");
      if (passwordInput.value === ADMIN_PASSWORD) {
        localStorage.setItem("adminAuthenticated", "true");
        passwordInput.value = "";
        showNotice("Admin access granted.");
        toggleAdminView();
      } else {
        showNotice("Incorrect admin password.");
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("adminAuthenticated");
      showNotice("Logged out of admin.");
      toggleAdminView();
    });
  }

  toggleAdminView();
}

function loadFruitToForm(fruitId) {
  const fruit = fruitById(fruitId);
  if (!fruit) return;
  const form = document.getElementById("admin-form");
  if (!form) return;
  const idField = form.elements.namedItem("id");
  const nameField = form.elements.namedItem("name");
  const priceField = form.elements.namedItem("price");
  const unitField = form.elements.namedItem("unit");
  const imageField = form.elements.namedItem("image");
  const descriptionField = form.elements.namedItem("description");

  idField.value = fruit.id;
  nameField.value = fruit.name;
  priceField.value = fruit.price;
  unitField.value = fruit.unit;
  imageField.value = fruit.image;
  descriptionField.value = fruit.description;
  pendingImageData = "";
  updateImagePreview(fruit.image);
  showNotice("Fruit loaded for editing.");
}

function deleteFruit(fruitId) {
  const fruits = getFruits().filter((fruit) => fruit.id !== fruitId);
  saveFruits(fruits);

  const cart = getCart().filter((item) => item.id !== fruitId);
  saveCart(cart);
  renderAdminTable();
  renderAllFruits();
  showNotice("Fruit deleted.");
}

function handleAdminForm() {
  const form = document.getElementById("admin-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const idField = form.elements.namedItem("id");
    const nameField = form.elements.namedItem("name");
    const priceField = form.elements.namedItem("price");
    const unitField = form.elements.namedItem("unit");
    const imageField = form.elements.namedItem("image");
    const descriptionField = form.elements.namedItem("description");

    const payload = {
      id: (idField.value || "").trim(),
      name: nameField.value.trim(),
      price: Number(priceField.value),
      unit: unitField.value.trim(),
      image: (pendingImageData || imageField.value || "").trim(),
      description: descriptionField.value.trim(),
    };

    if (!payload.id) {
      payload.id = slugify(payload.name);
    }

    if (!payload.name || !payload.unit || !payload.image || !payload.description || !payload.price) {
      showNotice("Please complete all fields correctly.");
      return;
    }

    const fruits = getFruits();
    const index = fruits.findIndex((fruit) => fruit.id === payload.id);
    if (index >= 0) {
      fruits[index] = payload;
      showNotice("Fruit updated.");
    } else {
      fruits.push(payload);
      showNotice("Fruit added.");
    }

    saveFruits(fruits);
    form.reset();
    const uploadField = document.getElementById("image-upload");
    if (uploadField) {
      uploadField.value = "";
    }
    pendingImageData = "";
    updateImagePreview("");
    renderAdminTable();
    renderAllFruits();
    renderFeaturedFruits();
  });
}

function updateImagePreview(imageSrc) {
  const preview = document.getElementById("image-preview");
  if (!preview) return;
  if (imageSrc) {
    preview.src = imageSrc;
    preview.hidden = false;
  } else {
    preview.hidden = true;
    preview.removeAttribute("src");
  }
}

function handleImageUpload() {
  const fileInput = document.getElementById("image-upload");
  const imageUrlInput = document.getElementById("image");
  if (!fileInput) return;

  if (imageUrlInput) {
    imageUrlInput.addEventListener("input", () => {
      if (!pendingImageData) {
        updateImagePreview(imageUrlInput.value.trim());
      }
    });
  }

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showNotice("Please select a valid image file.");
      fileInput.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      pendingImageData = reader.result;
      updateImagePreview(pendingImageData);
      showNotice("Image uploaded and ready to save.");
    };
    reader.readAsDataURL(file);
  });
}

function renderOrderHistory() {
  const container = document.getElementById("order-history-list");
  if (!container) return;

  const orders = getOrders();
  if (!orders.length) {
    container.innerHTML = `<p class="panel">No orders yet. Complete checkout to see history.</p>`;
    return;
  }

  container.innerHTML = orders
    .map(
      (order) => `
      <article class="panel order-card">
        <h3>${order.id}</h3>
        <p><strong>Date:</strong> ${new Date(order.date).toLocaleString()}</p>
        <p><strong>Customer:</strong> ${order.customer}</p>
        <p><strong>Phone:</strong> ${order.phone}</p>
        <p><strong>Payment:</strong> ${order.payment}</p>
        <p><strong>Address:</strong> ${order.address}</p>
        <p><strong>Total:</strong> ${currency(order.total)}</p>
        <div class="order-lines">
          ${order.items
            .map(
              (item) =>
                `<p>- ${item.name} x ${item.qty} (${currency(item.unitPrice)} each) = ${currency(
                  item.lineTotal
                )}</p>`
            )
            .join("")}
        </div>
      </article>
    `
    )
    .join("");
}

function showNotice(message) {
  const notice = document.getElementById("notice");
  if (!notice) return;
  notice.textContent = message;
  notice.hidden = false;
  setTimeout(() => {
    notice.hidden = true;
  }, 1400);
}

function handleContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.reset();
    showNotice("Thanks for your message. We will get back to you soon.");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  renderFeaturedFruits();
  renderAllFruits();
  renderCartPage();
  renderAdminTable();
  renderOrderHistory();
  handleContactForm();
  handleCheckoutForm();
  handleFruitSearch();
  setupAdminGate();
  handleAdminForm();
  handleImageUpload();
});
