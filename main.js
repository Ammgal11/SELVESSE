document.addEventListener("DOMContentLoaded", () => {
  /* ============================
     MENÚ MÓVIL
     ============================ */
  const topbar = document.querySelector(".topbar");
  const menuToggle = document.querySelector(".menu-toggle");
  const body = document.body;

  if (menuToggle && topbar) {
    menuToggle.addEventListener("click", () => {
      topbar.classList.toggle("topbar--open");
      body.classList.toggle("no-scroll");
    });

    // Cerrar menú al hacer clic en un enlace
    topbar.querySelectorAll("a[href^='#']").forEach((link) => {
      link.addEventListener("click", () => {
        topbar.classList.remove("topbar--open");
        body.classList.remove("no-scroll");
      });
    });
  }

  /* ============================
     SCROLL REVEAL SUAVE
     ============================ */
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealElements.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    // Fallback
    revealElements.forEach((el) => el.classList.add("visible"));
  }

  /* ============================
     CARRITO (PORTAFOLIO)
     ============================ */

  const CART_KEY = "selvesseCart";

  const cartToggleButtons = document.querySelectorAll(".cart-toggle");
  const cartOverlay = document.getElementById("cart-overlay");
  const cartPanel = document.getElementById("cart-panel");
  const cartCloseBtn = cartPanel?.querySelector(".cart-panel__close");
  const cartItemsList = document.getElementById("cart-items");
  const cartEmptyMsg = cartPanel?.querySelector(".cart-panel__empty");
  const cartTotalEl = document.getElementById("cart-total");
  const cartCountEl = document.getElementById("cart-count");
  const addToCartButtons = document.querySelectorAll(".producto__btn");

  function loadCart() {
    try {
      const stored = localStorage.getItem(CART_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (e) {
      return {};
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function getCartSummary(cart) {
    let totalQty = 0;
    let totalPrice = 0;
    Object.values(cart).forEach((item) => {
      totalQty += item.qty;
      totalPrice += item.price * item.qty;
    });
    return { totalQty, totalPrice };
  }

  function formatPrice(num) {
    return num.toFixed(2).replace(".", ",") + " €";
  }

  function updateCartUI() {
    const cart = loadCart();
    const { totalQty, totalPrice } = getCartSummary(cart);

    // Contador en el menú
    if (cartCountEl) {
      cartCountEl.textContent = totalQty.toString();
    }

    if (!cartPanel || !cartItemsList || !cartEmptyMsg || !cartTotalEl) return;

    cartItemsList.innerHTML = "";

    if (totalQty === 0) {
      cartEmptyMsg.style.display = "block";
    } else {
      cartEmptyMsg.style.display = "none";

      Object.values(cart).forEach((item) => {
        const li = document.createElement("li");
        li.className = "cart-panel__item";

        li.innerHTML = `
          <div class="cart-panel__item-nombre">
            ${item.name}
            <div class="cart-panel__item-cantidad">Cantidad: ${item.qty}</div>
          </div>
          <div class="cart-panel__item-precio">
            ${formatPrice(item.price * item.qty)}
          </div>
        `;

        cartItemsList.appendChild(li);
      });
    }

    cartTotalEl.textContent = formatPrice(totalPrice);
  }

  function openCart() {
    if (!cartPanel || !cartOverlay) return;
    cartPanel.classList.add("cart-panel--open");
    cartOverlay.classList.add("cart-overlay--visible");
    body.classList.add("no-scroll");
  }

  function closeCart() {
    if (!cartPanel || !cartOverlay) return;
    cartPanel.classList.remove("cart-panel--open");
    cartOverlay.classList.remove("cart-overlay--visible");
    body.classList.remove("no-scroll");
  }

  // Eventos del panel
  cartToggleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      openCart();
    });
  });

  cartOverlay?.addEventListener("click", closeCart);
  cartCloseBtn?.addEventListener("click", closeCart);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCart();
    }
  });

  // Añadir productos
  addToCartButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const el = e.currentTarget;

      const id = el.getAttribute("data-product-id");
      const name = el.getAttribute("data-product-name");
      const priceStr = el.getAttribute("data-product-price");

      if (!id || !name || !priceStr) return;

      const price = parseFloat(priceStr.replace(",", "."));
      if (isNaN(price)) return;

      const cart = loadCart();
      if (!cart[id]) {
        cart[id] = { id, name, price, qty: 1 };
      } else {
        cart[id].qty += 1;
      }

      saveCart(cart);
      updateCartUI();
      openCart();
    });
  });

  // Inicializar al cargar
  updateCartUI();
});


