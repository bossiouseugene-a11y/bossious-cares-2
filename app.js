const products = [
  {
    id: 1,
    name: "Mineral Water",
    price: 50,
    emoji: "💧"
  },
  {
    id: 2,
    name: "Bread",
    price: 70,
    emoji: "🍞"
  },
  {
    id: 3,
    name: "Milk",
    price: 80,
    emoji: "🥛"
  },
  {
    id: 4,
    name: "Soda",
    price: 60,
    emoji: "🥤"
  },
  {
    id: 5,
    name: "Biscuits",
    price: 50,
    emoji: "🍪"
  },
  {
    id: 6,
    name: "Snacks",
    price: 100,
    emoji: "🍿"
  }
];

let cart = [];

function displayProducts() {
  const container = document.getElementById("products");

  container.innerHTML = products.map(product => `
    <div class="product">

      <div class="product-image">
        ${product.emoji}
      </div>

      <h3>${product.name}</h3>

      <div class="price">
        KSh ${product.price}
      </div>

      <button
        class="add-button"
        onclick="addToCart(${product.id})">
        Add to Cart
      </button>

    </div>
  `).join("");
}

function addToCart(productId) {
  const product = products.find(item => item.id === productId);

  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  updateCart();

  alert(`${product.name} added to cart`);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);

  updateCart();
}

function changeQuantity(productId, change) {
  const item = cart.find(item => item.id === productId);

  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  updateCart();
}

function calculateTotal() {
  return cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
}

function updateCart() {
  const cartCount = document.getElementById("cartCount");

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  cartCount.textContent = totalItems;

  displayCart();
}

function displayCart() {
  const container = document.getElementById("cartItems");
  const totalElement = document.getElementById("cartTotal");

  if (cart.length === 0) {
    container.innerHTML = `
      <p>Your cart is empty.</p>
    `;

    totalElement.textContent = "0";
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">

      <div>
        <strong>${item.name}</strong>
        <br>
        KSh ${item.price} × ${item.quantity}
      </div>

      <div>
        <button onclick="changeQuantity(${item.id}, -1)">
          −
        </button>

        <button onclick="changeQuantity(${item.id}, 1)">
          +
        </button>

        <button onclick="removeFromCart(${item.id})">
          Remove
        </button>
      </div>

    </div>
  `).join("");

  totalElement.textContent = calculateTotal();
}

function openCart() {
  document
    .getElementById("cartModal")
    .classList.remove("hidden");

  displayCart();
}

function closeCart() {
  document
    .getElementById("cartModal")
    .classList.add("hidden");
}

function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  const total = calculateTotal();

  alert(
    `Your order total is KSh ${total}.\n\n` +
    `Checkout and M-PESA payment will be connected in the next stage.`
  );
}

displayProducts();
updateCart();
