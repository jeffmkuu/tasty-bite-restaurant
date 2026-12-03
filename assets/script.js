// Tasty Bite menu. Edit these items, prices and image links to match your restaurant.
const WHATSAPP_NUMBER = "254115430100"; // Business WhatsApp number (country code, digits only, no +).
const menuItems = [
  {id:1,name:"Grilled Chicken & Rice",category:"Lunch",price:650,description:"Juicy grilled chicken served with seasoned rice and fresh greens.",image:"https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85",featured:true},
  {id:2,name:"Classic Beef Burger",category:"Fast Foods",price:550,description:"A hearty beef patty with lettuce, tomato and our house sauce.",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85",featured:true},
  {id:3,name:"Fluffy Pancakes",category:"Breakfast",price:400,description:"Golden pancakes served with fruit and a drizzle of syrup.",image:"https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=900&q=85",featured:true},
  {id:4,name:"Creamy Chicken Pasta",category:"Dinner",price:700,description:"Pasta tossed in a rich creamy sauce with tender chicken.",image:"https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85",featured:true},
  {id:5,name:"Crispy French Fries",category:"Fast Foods",price:250,description:"Golden, crispy fries with a light seasoning.",image:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85"},
  {id:6,name:"Fresh Garden Salad",category:"Lunch",price:350,description:"Crunchy seasonal vegetables with a light house dressing.",image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85"},
  {id:7,name:"Fresh Orange Juice",category:"Drinks",price:220,description:"Freshly squeezed orange juice, served chilled.",image:"https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85"},
  {id:8,name:"Chocolate Cake",category:"Desserts",price:300,description:"A rich chocolate treat for the perfect finish.",image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85"}
];
let cart = [];

const money = amount => "KES " + Number(amount).toLocaleString("en-KE");
const safe = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));

function renderMenu(category = "all") {
  const visible = category === "all" ? menuItems : menuItems.filter(item => item.category === category);
  document.getElementById("foodGrid").innerHTML = visible.map(item => `
    <article class="food-card">
      <div class="food-image"><img src="${item.image}" alt="${safe(item.name)}" loading="lazy"><span class="food-tag">${safe(item.category)}</span></div>
      <div class="food-info">
        <div class="food-title-row"><h3>${safe(item.name)}</h3><strong>${money(item.price)}</strong></div>
        <p>${safe(item.description)}</p>
        <button class="add-btn" data-add="${item.id}">Add to order <span>＋</span></button>
      </div>
    </article>`).join("");
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("floatingCount").textContent = count;
  document.getElementById("cartTotal").textContent = money(total);
  const target = document.getElementById("cartItems");
  if (!cart.length) {
    target.innerHTML = '<p class="empty-cart">Your basket is waiting for something tasty.</p>';
    return;
  }
  target.innerHTML = cart.map((item, index) => `
    <div class="cart-line">
      <div><b>${safe(item.name)}</b><small>${money(item.price)} each</small>
        <div class="qty-controls">
          <button data-action="minus" data-index="${index}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button data-action="plus" data-index="${index}" aria-label="Increase quantity">＋</button>
          <button data-action="remove" data-index="${index}" aria-label="Remove item">×</button>
        </div>
      </div>
      <strong>${money(item.price * item.quantity)}</strong>
    </div>`).join("");
}

function openCart() { document.getElementById("cartBackdrop").classList.add("open"); }
function closeCart() { document.getElementById("cartBackdrop").classList.remove("open"); }

document.getElementById("foodGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = menuItems.find(item => item.id === Number(button.dataset.add));
  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({...product, quantity:1});
  renderCart();
  openCart();
});

document.getElementById("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  document.querySelectorAll(".filter").forEach(filter => filter.classList.remove("active"));
  button.classList.add("active");
  renderMenu(button.dataset.category);
});

document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const index = Number(button.dataset.index);
  if (button.dataset.action === "plus") cart[index].quantity += 1;
  if (button.dataset.action === "minus") cart[index].quantity -= 1;
  if (button.dataset.action === "remove" || cart[index].quantity <= 0) cart.splice(index, 1);
  renderCart();
});

document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("floatingCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("cartBackdrop").addEventListener("click", event => {
  if (event.target.id === "cartBackdrop") closeCart();
});
document.addEventListener("keydown", event => { if (event.key === "Escape") closeCart(); });

document.getElementById("checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  const message = document.getElementById("checkoutMessage");
  if (!cart.length) { message.textContent = "Please add at least one menu item first."; return; }
  const form = new FormData(event.currentTarget);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const lines = cart.map(item => `• ${item.name} x ${item.quantity} — ${money(item.price * item.quantity)}`);
  const text = [
    "Hello Tasty Bite! I would like to place an order:",
    "",
    ...lines,
    "",
    `Total: ${money(total)}`,
    `Name: ${form.get("customer")}`,
    `Phone: ${form.get("phone")}`,
    `Location: ${form.get("location")}`,
    `Order type: ${form.get("fulfilment")}`,
    `Notes: ${form.get("notes") || "None"}`
  ].join("\n");
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  message.textContent = "Your order has been prepared in WhatsApp. Send the message there to confirm.";
});

document.getElementById("menuToggle").addEventListener("click", () => {
  const links = document.getElementById("navLinks");
  const opened = links.classList.toggle("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", String(opened));
});
document.querySelectorAll("#navLinks a").forEach(link => link.addEventListener("click", () => {
  document.getElementById("navLinks").classList.remove("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
}));
document.getElementById("year").textContent = new Date().getFullYear();
renderMenu();
renderCart();