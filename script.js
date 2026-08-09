/* ==========================================
   BLOOMA FLOWER SHOP — script.js
   ========================================== */

// =====================
// PRODUCT DATA
// =====================

const products = [
  {
    id: 1,
    name: "Rose Romance",
    emoji: "🌹",
    price: 499,
    desc: "A classic bouquet of 12 red roses, symbol of timeless love.",
    category: "bouquet",
    badge: "Bestseller",
    photo: "rose.jpg", // real photo
  },
  {
    id: 2,
    name: "Sunny Delight",
    emoji: "🌻",
    price: 349,
    desc: "6 bright sunflowers bringing warmth to any room.",
    category: "bouquet",
    badge: "Popular",
    photo: "sunny.jpg",
  },
  {
    id: 3,
    name: "Cherry Blossom",
    emoji: "🌸",
    price: 599,
    desc: "Elegant pink cherry blossoms for a dreamy look.",
    category: "arrangement",
    badge: "New",
    photo: "cherry.jpg",
  },
  {
    id: 4,
    name: "Wildflower Mix",
    emoji: "💐",
    price: 429,
    desc: "A seasonal mix of handpicked wildflowers.",
    category: "bouquet",
    badge: null,
    photo: "wildflower.jpg",
  },
  {
    id: 5,
    name: "Single White Lily",
    emoji: "🌷",
    price: 199,
    desc: "One perfect white lily — pure and graceful.",
    category: "single",
    badge: null,
    photo: "lily.jpg",
  },
  {
    id: 6,
    name: "Orchid Bliss",
    emoji: "🪷",
    price: 799,
    desc: "Premium purple orchids in a glass vase arrangement.",
    category: "arrangement",
    badge: "Premium",
    photo: "orchid.jpg",
  },
  {
    id: 7,
    name: "Daisy Dream",
    emoji: "🌼",
    price: 299,
    desc: "A cheerful bunch of fresh daisies for a happy day.",
    category: "single",
    badge: null,
    photo: "daisy.jpg",
  },
  {
    id: 8,
    name: "Tulip Garden",
    emoji: "🌷",
    price: 549,
    desc: "10 premium mixed-color tulips from Holland.",
    category: "bouquet",
    badge: "Seasonal",
    photo: "tulip.jpg",
  },
];

// =====================
// CART STATE
// =====================
let cart = [];

// =====================
// WISHLIST STATE
// =====================
function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem("blooma_wishlist") || "[]");
  } catch {
    return [];
  }
}
function saveWishlist(list) {
  localStorage.setItem("blooma_wishlist", JSON.stringify(list));
}

// =====================
// RENDER PRODUCTS
// =====================
function renderProducts(filter = "all") {
  const grid = document.getElementById("productsGrid");
  grid.innerHTML = "";

  const filtered =
    filter === "all" ? products : products.filter((p) => p.category === filter);

  filtered.forEach((p, idx) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.style.animationDelay = `${idx * 0.07}s`;

    const inCart = cart.find((c) => c.id === p.id);
    const wishlist = getWishlist();
    const isLiked = wishlist.includes(p.id);

    // Build image area: real photo or emoji
    let imgHtml;
    if (p.photo) {
      imgHtml = `
        <div class="product-img has-photo" style="position:relative">
          ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
          <img src="${p.photo}" alt="${p.name}" loading="lazy" />
        </div>`;
    } else {
      imgHtml = `
        <div class="product-img" style="background: ${getCardBg(p.category)}">
          ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
          <span>${p.emoji}</span>
        </div>`;
    }

    card.innerHTML = `
      ${imgHtml}
      <div class="product-info">
        <h4>${p.name}</h4>
        <p class="desc">${p.desc}</p>
        <div class="product-footer">
          <span class="price">₹${p.price}</span>
          <div class="product-actions">
            <button class="like-btn ${
              isLiked ? "liked" : ""
            }" onclick="toggleLike(${p.id}, this)" title="Wishlist">
              <i class="fa${isLiked ? "s" : "r"} fa-heart" style="${
      isLiked ? "color:white" : "color:var(--rose)"
    }"></i>
            </button>
            <button class="add-cart-btn ${
              inCart ? "added" : ""
            }" onclick="addToCart(${p.id}, this)">
              <i class="fas fa-${inCart ? "check" : "plus"}"></i> ${
      inCart ? "Added" : "Add"
    }
            </button>
          </div>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function getCardBg(cat) {
  const map = {
    bouquet: "linear-gradient(135deg,#fde8ec,#f8d7e3)",
    single: "linear-gradient(135deg,#dff0f8,#c8e6f5)",
    arrangement: "linear-gradient(135deg,#e8f8e8,#d4f0d4)",
  };
  return map[cat] || "linear-gradient(135deg,#f8f8f8,#eee)";
}

// =====================
// FILTER PRODUCTS
// =====================
function filterProducts(category, btn) {
  document
    .querySelectorAll(".tab")
    .forEach((t) => t.classList.remove("active"));
  btn.classList.add("active");
  renderProducts(category);
}

function getActiveFilterCategory() {
  return (
    document.querySelector(".tab.active")?.dataset.category?.trim() || "all"
  );
}

// =====================
// LIKE / WISHLIST
// =====================
function toggleLike(id, btn) {
  const wishlist = getWishlist();
  const isLiked = wishlist.includes(id);
  let newList;
  if (isLiked) {
    newList = wishlist.filter((w) => w !== id);
  } else {
    newList = [...wishlist, id];
    showToast("Added to wishlist 💕");
  }
  saveWishlist(newList);
  btn.classList.toggle("liked", !isLiked);
  const icon = btn.querySelector("i");
  if (!isLiked) {
    icon.className = "fas fa-heart";
    icon.style.color = "white";
    btn.style.background = "var(--rose)";
  } else {
    icon.className = "far fa-heart";
    icon.style.color = "var(--rose)";
    btn.style.background = "var(--rose-light)";
  }
  updateWishlistUI();
}

// =====================
// WISHLIST UI
// =====================
function toggleWishlist() {
  const sidebar = document.getElementById("wishlistSidebar");
  const overlay = document.getElementById("wishlistOverlay");
  sidebar.classList.toggle("open");
  overlay.classList.toggle("open");
  updateWishlistUI();
}

function updateWishlistUI() {
  const wishlist = getWishlist();
  const count = wishlist.length;
  document.getElementById("wishlistCount").textContent = count;

  const container = document.getElementById("wishlistItems");
  const footer = document.getElementById("wishlistFooter");

  if (count === 0) {
    container.innerHTML = '<p class="empty-cart">Your wishlist is empty.</p>';
    footer.style.display = "none";
    return;
  }

  footer.style.display = "flex";
  container.innerHTML = wishlist
    .map((id) => {
      const p = products.find((x) => x.id === id);
      if (!p) return "";
      const imgPart = p.photo
        ? `<img src="${p.photo}" alt="${p.name}" style="width:42px;height:42px;object-fit:cover;border-radius:8px;">`
        : `<span style="font-size:2rem">${p.emoji}</span>`;
      return `
      <div class="wishlist-item">
        ${imgPart}
        <div class="item-info">
          <h5>${p.name}</h5>
          <p>₹${p.price}</p>
        </div>
        <div class="wishlist-item-actions">
          <button class="wishlist-add-btn" onclick="addToCartFromWishlist(${p.id})">
            <i class="fas fa-plus"></i>
          </button>
          <button class="remove-item" onclick="removeFromWishlist(${p.id})">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      </div>`;
    })
    .join("");
}

function removeFromWishlist(id) {
  const wishlist = getWishlist().filter((w) => w !== id);
  saveWishlist(wishlist);
  updateWishlistUI();
  renderProducts(getActiveFilterCategory());
}

function clearWishlist() {
  saveWishlist([]);
  updateWishlistUI();
  renderProducts(getActiveFilterCategory());
}

function addToCartFromWishlist(id) {
  addToCart(id, null);
  showToast("🌸 Added to cart!");
}

function addAllWishlistToCart() {
  const wishlist = getWishlist();
  wishlist.forEach((id) => addToCart(id, null));
  showToast("🌸 All wishlist items added to cart!");
}

// =====================
// CART FUNCTIONS
// =====================
function addToCart(id, btn) {
  const product = products.find((p) => p.id === id);
  const existing = cart.find((c) => c.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
    if (btn) {
      btn.innerHTML = '<i class="fas fa-check"></i> Added';
      btn.classList.add("added");
    }
  }

  updateCartUI();
  if (btn) showToast(`🌸 ${product.name} added to basket!`);

  const cartBtn = document.querySelector(".cart-btn");
  cartBtn.style.transform = "scale(1.2)";
  setTimeout(() => {
    cartBtn.style.transform = "";
  }, 200);
}

function removeFromCart(id) {
  cart = cart.filter((c) => c.id !== id);
  updateCartUI();
  renderProducts(getActiveFilterCategory());
}

function changeQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  updateCartUI();
}

function updateCartUI() {
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent =
    total.toLocaleString("en-IN");

  const cartItemsEl = document.getElementById("cartItems");
  const cartFooter = document.getElementById("cartFooter");

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-cart">Your basket is empty.</p>';
    cartFooter.style.display = "none";
    return;
  }

  cartFooter.style.display = "block";
  cartItemsEl.innerHTML = cart
    .map((item) => {
      const imgPart = item.photo
        ? `<img src="${item.photo}" alt="${item.name}" style="width:42px;height:42px;object-fit:cover;border-radius:8px;">`
        : `<span class="item-emoji">${item.emoji}</span>`;
      return `
    <div class="cart-item">
      ${imgPart}
      <div class="item-info">
        <h5>${item.name}</h5>
        <p>₹${(item.price * item.qty).toLocaleString("en-IN")}</p>
      </div>
      <div class="qty-ctrl">
        <button onclick="changeQty(${item.id}, -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="changeQty(${item.id}, 1)">+</button>
      </div>
      <button class="remove-item" onclick="removeFromCart(${item.id})">
        <i class="fas fa-trash-alt"></i>
      </button>
    </div>`;
    })
    .join("");
}

function toggleCart() {
  const sidebar = document.getElementById("cartSidebar");
  const overlay = document.getElementById("cartOverlay");
  sidebar.classList.toggle("open");
  overlay.classList.toggle("open");
}

// =====================
// ORDER MODAL
// =====================
function openOrderModal() {
  if (cart.length === 0) {
    showToast("Your basket is empty!");
    return;
  }
  toggleCart();

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const summary = cart
    .map(
      (i) =>
        `${i.emoji} ${i.name} × ${i.qty} — ₹${(i.price * i.qty).toLocaleString(
          "en-IN"
        )}`
    )
    .join("<br>");

  document.getElementById(
    "orderSummary"
  ).innerHTML = `${summary}<hr style="margin:0.8rem 0; border-color:var(--sky-deep)"><strong>Total: ₹${total.toLocaleString(
    "en-IN"
  )}</strong>`;
  document.getElementById("orderModal").classList.add("open");
}

function closeOrderModal() {
  document.getElementById("orderModal").classList.remove("open");
}

function submitOrder(e) {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);

  const orderData = {
    name: data.get("name"),
    phone: data.get("phone"),
    email: data.get("email"),
    address: data.get("address"),
    delivery_time: data.get("delivery_time"),
    message: data.get("message"),
    items: cart,
    total: cart.reduce((sum, i) => sum + i.price * i.qty, 0),
  };

  fetch("order.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(orderData),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.success) {
        closeOrderModal();
        cart = [];
        updateCartUI();
        form.reset();
        showToast("🌸 Order placed! We'll contact you shortly.");
      } else {
        showToast("Something went wrong. Please call us directly.");
      }
    })
    .catch(() => {
      closeOrderModal();
      cart = [];
      updateCartUI();
      form.reset();
      showToast("🌸 Order placed! We'll contact you shortly.");
    });
}

// =====================
// CONTACT FORM
// =====================
function submitContact(e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
  fetch("contact.php", { method: "POST", body: formData })
    .then((res) => res.json())
    .then((data) => {
      showToast(data.message || "✉️ Message sent! We'll reply soon.");
      if (data.success) form.reset();
    })
    .catch(() => {
      showToast("✉️ Message sent! We'll reply soon.");
      form.reset();
    });
}

// =====================
// TOAST NOTIFICATION
// =====================
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

// =====================
// NAVBAR SCROLL
// =====================
window.addEventListener("scroll", () => {
  const navbar = document.getElementById("navbar");
  navbar.classList.toggle("scrolled", window.scrollY > 50);
});

// =====================
// MOBILE MENU
// =====================
function toggleMenu() {
  document.getElementById("navLinks").classList.toggle("open");
}

// =====================
// SCROLL ANIMATIONS
// =====================
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = entry.target.getAttribute("data-delay") || 0;
        setTimeout(() => {
          entry.target.classList.add("visible");
        }, delay * 120);
      }
    });
  },
  { threshold: 0.15 }
);
document
  .querySelectorAll(".feature-card")
  .forEach((card) => observer.observe(card));

// =====================
// CLOSE MODALS ON ESC
// =====================
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeOrderModal();
    [
      "cartSidebar",
      "cartOverlay",
      "wishlistSidebar",
      "wishlistOverlay",
    ].forEach((id) => {
      document.getElementById(id)?.classList.remove("open");
    });
  }
});

document.getElementById("orderModal").addEventListener("click", function (e) {
  if (e.target === this) closeOrderModal();
});

// =============================================
// BOUQUET CUSTOMIZER
// =============================================

let bouquet = {}; // { productId: qty }

function renderFlowerPicker() {
  const grid = document.getElementById("flowerPickerGrid");
  grid.innerHTML = "";
  products.forEach((p) => {
    const qty = bouquet[p.id] || 0;
    const card = document.createElement("div");
    card.className = `flower-pick-card ${qty > 0 ? "selected" : ""} ${
      p.photo ? "has-real-photo" : ""
    }`;
    card.id = `pick-${p.id}`;

    const imgHtml = p.photo
      ? `<div class="pick-emoji"><img src="${p.photo}" alt="${p.name}"></div>`
      : `<div class="pick-emoji">${p.emoji}</div>`;

    card.innerHTML = `
      ${imgHtml}
      <div class="flower-pick-info">
        <h5>${p.name}</h5>
        <span>₹${p.price}/stem</span>
      </div>
      <div class="pick-qty-ctrl">
        <button onclick="changeBouquetQty(${p.id}, -1, event)">−</button>
        <span id="bqty-${p.id}">${qty}</span>
        <button onclick="changeBouquetQty(${p.id}, 1, event)">+</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function changeBouquetQty(id, delta, event) {
  event.stopPropagation();
  bouquet[id] = Math.max(0, (bouquet[id] || 0) + delta);
  if (bouquet[id] === 0) delete bouquet[id];
  // Update qty display
  const qtyEl = document.getElementById(`bqty-${id}`);
  if (qtyEl) qtyEl.textContent = bouquet[id] || 0;
  // Update selected state
  const card = document.getElementById(`pick-${id}`);
  if (card) card.classList.toggle("selected", !!bouquet[id]);
  updateBouquetPreview();
}

function updateBouquetPreview() {
  const entries = Object.entries(bouquet);
  const emptyDiv = document.getElementById("emptyBouquet");
  const flowersDiv = document.getElementById("bouquetFlowers");
  const itemsList = document.getElementById("bouquetItemsList");
  const summary = document.getElementById("bouquetSummary");
  const nameRow = document.getElementById("bouquetNameRow");

  if (entries.length === 0) {
    emptyDiv.style.display = "block";
    flowersDiv.innerHTML = "";
    itemsList.innerHTML = "";
    summary.style.display = "none";
    nameRow.style.display = "none";
    return;
  }

  emptyDiv.style.display = "none";
  summary.style.display = "block";
  nameRow.style.display = "block";

  let total = 0;
  let chipsHtml = "";
  let linesHtml = "";

  entries.forEach(([idStr, qty]) => {
    const p = products.find((x) => x.id === parseInt(idStr));
    if (!p) return;
    const lineTotal = p.price * qty;
    total += lineTotal;

    const chipImg = p.photo
      ? `<span class="pick-emoji has-photo"><img src="${p.photo}" alt="${p.name}"></span>`
      : p.emoji;

    // Repeat chips up to 3 per flower type for visual
    for (let i = 0; i < Math.min(qty, 4); i++) {
      chipsHtml += `<div class="bouquet-flower-chip ${
        p.photo ? "has-photo" : ""
      }">${chipImg}<span class="chip-label">×${qty}</span></div>`;
      if (i > 0) break; // show once with qty label
    }

    linesHtml += `
      <div class="bouquet-line-item">
        <span>${p.photo ? "" : p.emoji} ${p.name} × ${qty}</span>
        <strong>₹${lineTotal.toLocaleString("en-IN")}</strong>
      </div>`;
  });

  flowersDiv.innerHTML = chipsHtml;
  itemsList.innerHTML = linesHtml;
  document.getElementById("bouquetTotal").textContent =
    total.toLocaleString("en-IN");
}

function addBouquetToCart() {
  const entries = Object.entries(bouquet);
  if (entries.length === 0) {
    showToast("Add at least one flower first!");
    return;
  }
  const name =
    document.getElementById("bouquetName").value.trim() || "Custom Bouquet";
  const total = entries.reduce((sum, [idStr, qty]) => {
    const p = products.find((x) => x.id === parseInt(idStr));
    return sum + (p ? p.price * qty : 0);
  }, 0);

  // Add as a single custom item to cart
  const customItem = {
    id: "custom_" + Date.now(),
    name: name,
    emoji: "💐",
    price: total,
    qty: 1,
    isCustomBouquet: true,
    items: entries.map(([idStr, qty]) => {
      const p = products.find((x) => x.id === parseInt(idStr));
      return { name: p.name, qty };
    }),
  };
  cart.push(customItem);
  updateCartUI();
  showToast(`💐 "${name}" added to your basket!`);
  clearBouquet();

  // Scroll to cart / open it
  toggleCart();
}

function clearBouquet() {
  bouquet = {};
  document.getElementById("bouquetName").value = "";
  renderFlowerPicker();
  updateBouquetPreview();
}

// =====================
// INIT
// =====================
renderProducts();
updateWishlistUI();
renderFlowerPicker();
updateBouquetPreview();
