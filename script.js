// ShopEase storefront: product rendering, search, filters, sorting and cart logic.

const products = [
  { id: 1, name: "Ceramic Sunday Mug", category: "Home", price: 549, tag: "Bestseller", description: "A slow-morning essential", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=85" },
  { id: 2, name: "Everyday Tote", category: "Accessories", price: 799, tag: "Popular", description: "Room for all your little things", image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=85" },
  { id: 3, name: "Soft Glow Candle", category: "Home", price: 699, tag: "New", description: "A warm, comforting scent", image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=85" },
  { id: 4, name: "Classic Timepiece", category: "Accessories", price: 1299, tag: "Editor's pick", description: "A clean look for every day", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85" },
  { id: 5, name: "Studio Planter", category: "Home", price: 899, tag: "Handpicked", description: "Give your favourite corner life", image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=85" },
  { id: 6, name: "Weekend Sneakers", category: "Lifestyle", price: 1799, tag: "Popular", description: "Comfort for wherever you go", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85" },
  { id: 7, name: "Minimal Desk Lamp", category: "Lifestyle", price: 1499, tag: "New", description: "A brighter way to focus", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=85" },
  { id: 8, name: "Travel Water Bottle", category: "Accessories", price: 649, tag: "Everyday pick", description: "Refill, reuse and repeat", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85" }
];

const productGrid = document.querySelector("#productGrid");
const searchInput = document.querySelector("#searchInput");
const categoryFilters = document.querySelector("#categoryFilters");
const sortSelect = document.querySelector("#sortSelect");
const cartDrawer = document.querySelector("#cartDrawer");
const drawerBackdrop = document.querySelector("#drawerBackdrop");
const cartItems = document.querySelector("#cartItems");
const cartEmpty = document.querySelector("#cartEmpty");
const cartSummary = document.querySelector("#cartSummary");
const toast = document.querySelector("#toast");

let activeCategory = "All";
let cart = loadCart();

function formatPrice(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(amount);
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("shopease-cart"));
    return Array.isArray(saved) ? saved.filter(item =>
      products.some(product => product.id === item.id) &&
      Number.isInteger(item.quantity) && item.quantity > 0
    ) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem("shopease-cart", JSON.stringify(cart));
}

function renderProducts() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  let visibleProducts = products.filter(product => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  switch (sortSelect.value) {
    case "low-high": visibleProducts.sort((a, b) => a.price - b.price); break;
    case "high-low": visibleProducts.sort((a, b) => b.price - a.price); break;
    case "name": visibleProducts.sort((a, b) => a.name.localeCompare(b.name)); break;
  }

  productGrid.innerHTML = visibleProducts.map(product => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-tag">${product.tag}</span>
        <button class="add-button" data-add="${product.id}" aria-label="Add ${product.name} to bag">+</button>
      </div>
      <div class="product-info">
        <div><h3>${product.name}</h3><p>${product.description}</p></div>
        <span class="product-price">${formatPrice(product.price)}</span>
      </div>
    </article>
  `).join("");

  document.querySelector("#emptyState").hidden = visibleProducts.length !== 0;
}

function addToCart(productId) {
  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) existingItem.quantity += 1;
  else cart.push({ id: productId, quantity: 1 });
  saveCart();
  renderCart();
  showToast("Added to your bag");
}

function changeQuantity(productId, change) {
  const item = cart.find(entry => entry.id === productId);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== productId);
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  renderCart();
  showToast("Item removed");
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => {
    const product = products.find(product => product.id === item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
  const delivery = subtotal === 0 || subtotal >= 1499 ? 0 : 79;
  const total = subtotal + delivery;

  document.querySelector("#cartCount").textContent = itemCount;
  document.querySelector("#drawerItemCount").textContent = `(${itemCount})`;
  document.querySelector("#cartSubtotal").textContent = formatPrice(subtotal);
  document.querySelector("#deliveryCost").textContent = delivery === 0 ? "Free" : formatPrice(delivery);
  document.querySelector("#cartTotal").textContent = formatPrice(total);

  cartItems.innerHTML = cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    if (!product) return "";
    return `
      <div class="cart-line">
        <img src="${product.image}" alt="${product.name}">
        <div>
          <h3>${product.name}</h3><p>${formatPrice(product.price)}</p>
          <div class="quantity-control">
            <button data-quantity="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button data-quantity="${product.id}" data-change="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="remove-button" data-remove="${product.id}">Remove</button>
      </div>`;
  }).join("");

  const isEmpty = cart.length === 0;
  cartEmpty.hidden = !isEmpty;
  cartSummary.hidden = isEmpty;
  cartItems.hidden = isEmpty;
}

function openCart() {
  cartDrawer.classList.add("open");
  drawerBackdrop.classList.add("show");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.querySelector("#closeCartBtn").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("show");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// Event delegation keeps product and cart controls working after re-rendering.
productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

categoryFilters.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  categoryFilters.querySelectorAll(".filter-chip").forEach(chip =>
    chip.classList.toggle("active", chip === button)
  );
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

cartItems.addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) changeQuantity(Number(quantityButton.dataset.quantity), Number(quantityButton.dataset.change));
  if (removeButton) removeFromCart(Number(removeButton.dataset.remove));
});

document.querySelector("#openCartBtn").addEventListener("click", openCart);
document.querySelector("#closeCartBtn").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.querySelector("#continueShoppingBtn").addEventListener("click", closeCart);

document.querySelector("#checkoutBtn").addEventListener("click", () => {
  closeCart();
  document.querySelector("#checkoutModal").classList.add("show");
});
function closeCheckoutModal() {
  document.querySelector("#checkoutModal").classList.remove("show");
  cart = [];
  saveCart();
  renderCart();
}
document.querySelector("#closeModalBtn").addEventListener("click", closeCheckoutModal);
document.querySelector("#finishCheckoutBtn").addEventListener("click", closeCheckoutModal);
document.querySelector("#checkoutModal").addEventListener("click", event => {
  if (event.target.id === "checkoutModal") closeCheckoutModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    document.querySelector("#checkoutModal").classList.remove("show");
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
