
// ======================================
// BOSSIOUS CARES 2.0
// SUPABASE DATABASE CONNECTION
// ======================================

const SUPABASE_URL =
  "https://zwovqtozfsmtunmymlbw.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_ELjqDbQthHu2UlDQJq4PZg_YdxNU8Vf";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// Temporary fallback products
let products = [
  { id: "1", name: "Mineral Water", price: 50, emoji: "💧" },
  { id: "2", name: "Bread", price: 70, emoji: "🍞" },
  { id: "3", name: "Milk", price: 80, emoji: "🥛" },
  { id: "4", name: "Soda", price: 60, emoji: "🥤" },
  { id: "5", name: "Biscuits", price: 50, emoji: "🍪" },
  { id: "6", name: "Snacks", price: 100, emoji: "🍿" }
];

let cart = [];

const DELIVERY_FEE = 70;


// LOAD PRODUCTS FROM SUPABASE
async function loadProducts() {

  const container = document.getElementById("products");

  container.innerHTML = "<p>Loading products...</p>";

  const { data, error } = await db
    .from("products")
    .select("id, name, price, category, is_available")
    .eq("is_available", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Supabase error:", error);
    container.innerHTML =
      "<p>Unable to load products. Please refresh the page.</p>";
    return;
  }

  products = data.map(product => ({
    ...product,
    price: Number(product.price),
    emoji: getEmoji(product.category)
  }));

  displayProducts();
}


function getEmoji(category) {
  const emojis = {
    Drinks: "🥤",
    Food: "🍞",
    Dairy: "🥛",
    Snacks: "🍪"
  };

  return emojis[category] || "🛍️";
}


// DISPLAY PRODUCTS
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
        onclick="addToCart('${product.id}')">
        Add to Cart
      </button>

    </div>

  `).join("");
}


// ADD TO CART
function addToCart(productId) {

  const product = products.find(
    item => String(item.id) === String(productId)
  );

  if (!product) return;

  const existingItem = cart.find(
    item => String(item.id) === String(productId)
  );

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


// REMOVE ITEM
function removeFromCart(productId) {

  cart = cart.filter(
    item => String(item.id) !== String(productId)
  );

  updateCart();
}


// CHANGE QUANTITY
function changeQuantity(productId, change) {

  const item = cart.find(
    item => String(item.id) === String(productId)
  );

  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  updateCart();
}


// CALCULATE SUBTOTAL
function calculateTotal() {

  return cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );
}


// UPDATE CART
function updateCart() {

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  document.getElementById("cartCount").textContent =
    totalItems;

  displayCart();
}


// DISPLAY CART
function displayCart() {

  const container = document.getElementById("cartItems");

  const subtotalElement = document.getElementById("cartTotal");
  const deliveryElement = document.getElementById("deliveryFee");
  const grandTotalElement = document.getElementById("grandTotal");

  if (cart.length === 0) {

    container.innerHTML = "<p>Your cart is empty.</p>";

    subtotalElement.textContent = "0";
    deliveryElement.textContent = "0";
    grandTotalElement.textContent = "0";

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
        <button onclick="changeQuantity('${item.id}', -1)">−</button>
        <button onclick="changeQuantity('${item.id}', 1)">+</button>
        <button onclick="removeFromCart('${item.id}')">Remove</button>
      </div>

    </div>

  `).join("");

  const subtotal = calculateTotal();

  subtotalElement.textContent = subtotal;
  deliveryElement.textContent = DELIVERY_FEE;
  grandTotalElement.textContent = subtotal + DELIVERY_FEE;
}


// OPEN CART
function openCart() {

  document.getElementById("cartModal")
    .classList.remove("hidden");

  displayCart();
}


// CLOSE CART
function closeCart() {

  document.getElementById("cartModal")
    .classList.add("hidden");
}


// OPEN CHECKOUT
function checkout() {

  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  const subtotal = calculateTotal();

  document.getElementById("checkoutSubtotal").textContent =
    subtotal;

  document.getElementById("checkoutDelivery").textContent =
    DELIVERY_FEE;

  document.getElementById("checkoutTotal").textContent =
    subtotal + DELIVERY_FEE;

  closeCart();

  document.getElementById("checkoutModal")
    .classList.remove("hidden");
}


// CLOSE CHECKOUT
function closeCheckout() {

  document.getElementById("checkoutModal")
    .classList.add("hidden");
}


// GET CUSTOMER LOCATION
function getLocation() {

  const status = document.getElementById("locationStatus");

  if (!navigator.geolocation) {
    status.textContent = "Location is not supported.";
    return;
  }

  status.textContent = "Getting your location...";

  navigator.geolocation.getCurrentPosition(

    function(position) {

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      status.innerHTML = `
        📍 Location captured successfully.<br>
        Latitude: ${latitude.toFixed(6)}<br>
        Longitude: ${longitude.toFixed(6)}
      `;

      window.customerLocation = {
        latitude,
        longitude
      };
    },

    function() {
      status.textContent =
        "Unable to get location. Please allow location access.";
    },

    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    }
  );
}


// CHECKOUT FORM
document.getElementById("checkoutForm")
  .addEventListener("submit", async function(event) {

    event.preventDefault();

    const name =
      document.getElementById("customerName")
        .value.trim();

    const phone =
      document.getElementById("customerPhone")
        .value.trim();

    const location =
      document.getElementById("deliveryLocation")
        .value.trim();

    if (!name || !phone || !location) {
      alert("Please complete all required fields.");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    const submitButton =
      event.target.querySelector(
        'button[type="submit"]'
      );

    submitButton.disabled = true;
    submitButton.textContent =
      "Processing order...";

    try {

      const orderItems = cart.map(item => ({
        product_id: item.id,
        quantity: item.quantity
      }));

      const { data, error } =
        await db.functions.invoke(
          "hyper-action",
          {
            body: {
              full_name: name,
              phone: phone,
              delivery_address: location,
              latitude:
                window.customerLocation?.latitude || null,
              longitude:
                window.customerLocation?.longitude || null,
              items: orderItems
            }
          }
        );

      if (error) {
        console.error(
          "Order error:",
          error
        );

        throw new Error(
          "Unable to submit your order."
        );
      }

      if (!data || !data.success) {
        throw new Error(
          data?.error ||
          "Order could not be created."
        );
      }

      // Display permanent order number
      document.getElementById(
        "orderNumber"
      ).textContent =
        data.order_number;

      // Close checkout
      closeCheckout();

      // Show success message
      document.getElementById(
        "successModal"
      ).classList.remove("hidden");

      // Clear cart
      cart = [];

      updateCart();

      // Clear form
      document.getElementById(
        "checkoutForm"
      ).reset();

      window.customerLocation = null;

    } catch (error) {

      console.error(error);

      alert(
        error.message ||
        "Something went wrong. Please try again."
      );

    } finally {

      submitButton.disabled = false;
      submitButton.textContent =
        "Place Order";
    }

  });


// CLOSE SUCCESS
function closeSuccess() {

  document.getElementById("successModal")
    .classList.add("hidden");
}


// START APPLICATION
displayProducts();
updateCart();
loadProducts();
