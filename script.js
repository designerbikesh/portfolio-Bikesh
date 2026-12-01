
/* =========================================
   PREMIUM RESTAURANT QR MENU
   HTML + CSS + JAVASCRIPT
   LOCAL STORAGE VERSION
========================================= */

// -----------------------------------------
// CONFIGURATION
// -----------------------------------------

const CONFIG = {
  restaurantName: "THE RESTAURANT",
  adminPIN: "1234",
  currency: "Rs.",
  storageKey: "premium_restaurant_menu_v1"
};

// -----------------------------------------
// INITIAL FOOD DATA
// -----------------------------------------

const defaultFoods = [
  {
    id: "food1",
    name: "Chicken Momo",
    category: "Momo",
    price: 250,
    type: "Non-Veg",
    available: true,
    description: "Delicious steamed chicken dumplings with special achar.",
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700"
  },
  {
    id: "food2",
    name: "Veg Chowmein",
    category: "Main Course",
    price: 180,
    type: "Veg",
    available: true,
    description: "Fresh noodles tossed with seasonal vegetables.",
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=700"
  },
  {
    id: "food3",
    name: "Chicken Pizza",
    category: "Pizza",
    price: 550,
    type: "Non-Veg",
    available: true,
    description: "Delicious pizza topped with chicken and cheese.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700"
  },
  {
    id: "food4",
    name: "French Fries",
    category: "Starters",
    price: 160,
    type: "Veg",
    available: true,
    description: "Golden crispy potato fries.",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700"
  },
  {
    id: "food5",
    name: "Cold Coffee",
    category: "Drinks",
    price: 180,
    type: "Veg",
    available: true,
    description: "Chilled creamy coffee for refreshing moments.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700"
  },
  {
    id: "food6",
    name: "Chocolate Cake",
    category: "Desserts",
    price: 220,
    type: "Veg",
    available: true,
    description: "Rich and delicious chocolate cake.",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700"
  }
];

// -----------------------------------------
// DOM ELEMENTS
// -----------------------------------------

const $ = id => document.getElementById(id);

const customerPage = $("customerPage");
const adminPage = $("adminPage");
const loginBox = $("loginBox");
const dashboard = $("dashboard");

const menuGrid = $("menuGrid");
const categoriesBox = $("categories");
const searchInput = $("searchInput");
const emptyState = $("emptyState");

let foods = [];
let activeCategory = "All";
let isLoggedIn = false;

// -----------------------------------------
// STORAGE
// -----------------------------------------

function loadFoods() {
  try {
    const saved = localStorage.getItem(CONFIG.storageKey);

    if (saved === null) {
      foods = defaultFoods.map(food => ({ ...food }));
      saveFoods();
      return;
    }

    const parsed = JSON.parse(saved);

    foods = Array.isArray(parsed)
      ? parsed.filter(food =>
          food &&
          typeof food.id === "string" &&
          typeof food.name === "string" &&
          typeof food.category === "string" &&
          Number.isFinite(Number(food.price))
        )
      : [];

  } catch (error) {
    console.error("Unable to load menu:", error);
    foods = defaultFoods.map(food => ({ ...food }));
  }
}

function saveFoods() {
  localStorage.setItem(
    CONFIG.storageKey,
    JSON.stringify(foods)
  );
}

// -----------------------------------------
// INITIALIZATION
// -----------------------------------------

function initialize() {

  $("restaurantName").textContent = CONFIG.restaurantName;
  $("footerName").textContent = CONFIG.restaurantName;
  $("year").textContent = new Date().getFullYear();

  loadFoods();

  const params = new URLSearchParams(window.location.search);

  const isAdminPage = params.get("admin") === "1";
  const table = params.get("table");

  if (isAdminPage) {
    customerPage.hidden = true;
    adminPage.hidden = false;
    updateAdminView();
  } else {
    customerPage.hidden = false;
    adminPage.hidden = true;

    if (table && /^\d{1,4}$/.test(table)) {
      $("tableBadge").hidden = false;
      $("tableNumber").textContent = "Table " + table;
    }

    renderCategories();
    renderMenu();
  }

}

// -----------------------------------------
// CATEGORY FILTER
// -----------------------------------------

function renderCategories() {

  const categoryList = [
    "All",
    ...new Set(
      foods
        .map(food => food.category.trim())
        .filter(Boolean)
    )
  ];

  categoriesBox.innerHTML = "";

  categoryList.forEach(category => {

    const button = document.createElement("button");

    button.className =
      "category-btn" +
      (activeCategory === category ? " active" : "");

    button.textContent = category;

    button.addEventListener("click", () => {

      activeCategory = category;

      renderCategories();
      renderMenu();

    });

    categoriesBox.appendChild(button);

  });

}

// -----------------------------------------
// SAFE IMAGE HANDLING
// -----------------------------------------

function safeImage(url) {

  try {

    const parsed = new URL(url);

    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:"
    ) {
      return parsed.href;
    }

  } catch (error) {}

  return "https://placehold.co/600x400?text=Food";

}

// -----------------------------------------
// CUSTOMER MENU
// -----------------------------------------

function renderMenu() {

  if (!menuGrid) return;

  const search = searchInput.value.toLowerCase().trim();

  const filteredFoods = foods.filter(food => {

    const matchesCategory =
      activeCategory === "All" ||
      food.category === activeCategory;

    const matchesSearch =
      food.name.toLowerCase().includes(search) ||
      food.description.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  menuGrid.innerHTML = "";

  const availableFoods = filteredFoods.filter(
    food => food.available
  );

  $("menuCount").textContent =
    `${availableFoods.length} dishes`;

  emptyState.hidden = availableFoods.length !== 0;

  filteredFoods.forEach(food => {

    const card = document.createElement("article");
    card.className = "food-card";

    const imageBox = document.createElement("div");
    imageBox.className = "food-image";

    const image = document.createElement("img");
    image.src = safeImage(food.image);
    image.alt = food.name;
    image.loading = "lazy";

    image.onerror = () => {
      image.src = "https://placehold.co/600x400?text=Food";
    };

    imageBox.appendChild(image);

    const type = document.createElement("span");

    type.className =
      "food-type " +
      (food.type === "Veg" ? "veg" : "nonveg");

    type.textContent = food.type;

    imageBox.appendChild(type);

    if (!food.available) {

      const overlay = document.createElement("div");
      overlay.className = "unavailable";
      overlay.textContent = "CURRENTLY UNAVAILABLE";

      imageBox.appendChild(overlay);

    }

    const info = document.createElement("div");
    info.className = "food-info";

    const name = document.createElement("h3");
    name.textContent = food.name;

    const description = document.createElement("p");
    description.textContent = food.description;

    const bottom = document.createElement("div");
    bottom.className = "food-bottom";

    const price = document.createElement("strong");
    price.className = "food-price";
    price.textContent =
      `${CONFIG.currency} ${Number(food.price).toLocaleString("en-IN")}`;

    const category = document.createElement("span");
    category.className = "food-category";
    category.textContent = food.category;

    bottom.append(price, category);

    info.append(name, description, bottom);

    card.append(imageBox, info);

    menuGrid.appendChild(card);

  });

}

// SEARCH

searchInput.addEventListener("input", renderMenu);

// -----------------------------------------
// ADMIN LOGIN
// -----------------------------------------

$("loginForm").addEventListener("submit", event => {

  event.preventDefault();

  const enteredPIN = $("adminPin").value;

  if (enteredPIN === CONFIG.adminPIN) {

    isLoggedIn = true;

    sessionStorage.setItem("restaurant_admin", "true");

    $("loginMessage").textContent = "";

    updateAdminView();

  } else {

    $("loginMessage").textContent = "Incorrect administrator PIN.";

  }

});

// -----------------------------------------
// ADMIN SESSION
// -----------------------------------------

function updateAdminView() {

  isLoggedIn =
    sessionStorage.getItem("restaurant_admin") === "true";

  loginBox.hidden = isLoggedIn;
  dashboard.hidden = !isLoggedIn;

  if (isLoggedIn) {
    renderAdminFoods();
    updateStats();
  }

}

// LOGOUT

$("logoutBtn").addEventListener("click", () => {

  sessionStorage.removeItem("restaurant_admin");

  isLoggedIn = false;

  $("adminPin").value = "";

  updateAdminView();

});

// -----------------------------------------
// ADD / EDIT FOOD
// -----------------------------------------

$("foodForm").addEventListener("submit", event => {

  event.preventDefault();

  if (!isLoggedIn) return;

  const editId = $("editId").value;

  const food = {

    id: editId || "food_" + Date.now() + "_" +
      Math.random().toString(36).slice(2, 8),

    name: $("foodName").value.trim(),

    category: $("foodCategory").value.trim(),

    price: Number($("foodPrice").value),

    image: $("foodImage").value.trim(),

    description: $("foodDescription").value.trim(),

    type: $("foodType").value,

    available: $("foodAvailable").checked

  };

  if (
    !food.name ||
    !food.category ||
    !food.description ||
    !Number.isFinite(food.price) ||
    food.price < 0
  ) {

    $("foodMessage").textContent =
      "Please enter valid food information.";

    return;

  }

  if (food.image) {

    try {

      const url = new URL(food.image);

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error();
      }

    } catch {

      $("foodMessage").textContent =
        "Please enter a valid image URL.";

      return;

    }

  }

  if (editId) {

    foods = foods.map(item =>
      item.id === editId ? food : item
    );

    $("foodMessage").textContent =
      "Food updated successfully!";

  } else {

    foods.push(food);

    $("foodMessage").textContent =
      "Food added successfully!";

  }

  saveFoods();

  resetFoodForm();

  renderAdminFoods();
  updateStats();

});

// -----------------------------------------
// RESET FORM
// -----------------------------------------

function resetFoodForm() {

  $("foodForm").reset();

  $("editId").value = "";

  $("foodAvailable").checked = true;

  $("formTitle").textContent = "Add New Food";

  $("cancelEdit").hidden = true;

}

$("cancelEdit").addEventListener("click", resetFoodForm);

// -----------------------------------------
// ADMIN FOOD LIST
// -----------------------------------------

function renderAdminFoods() {

  if (!isLoggedIn) return;

  const container = $("adminFoodList");

  container.innerHTML = "";

  if (!foods.length) {
    container.textContent = "No food items available.";
    return;
  }

  foods.forEach(food => {

    const row = document.createElement("div");
    row.className = "admin-food";

    const image = document.createElement("img");

    image.src = safeImage(food.image);
    image.alt = food.name;

    const info = document.createElement("div");
    info.className = "admin-food-info";

    const title = document.createElement("strong");
    title.textContent = food.name;

    const detail = document.createElement("small");

    detail.textContent =
      `${CONFIG.currency} ${food.price} • ` +
      `${food.available ? "Available" : "Unavailable"}`;

    info.append(title, detail);

    // EDIT BUTTON

    const editButton = document.createElement("button");

    editButton.className = "edit-btn";
    editButton.textContent = "Edit";

    editButton.addEventListener("click", () => {
      editFood(food.id);
    });

    // DELETE BUTTON

    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {

      if (!isLoggedIn) return;

      if (confirm(`Delete ${food.name}?`)) {

        foods = foods.filter(item => item.id !== food.id);

        saveFoods();

        renderAdminFoods();
        updateStats();

      }

    });

    // AVAILABILITY BUTTON

    const availabilityButton = document.createElement("button");

    availabilityButton.className = "edit-btn";

    availabilityButton.textContent =
      food.available ? "Hide" : "Show";

    availabilityButton.addEventListener("click", () => {

      food.available = !food.available;

      saveFoods();

      renderAdminFoods();
      updateStats();

    });

    row.append(
      image,
      info,
      editButton,
      availabilityButton,
      deleteButton
    );

    container.appendChild(row);

  });

}

// -----------------------------------------
// EDIT FOOD
// -----------------------------------------

function editFood(id) {

  if (!isLoggedIn) return;

  const food = foods.find(item => item.id === id);

  if (!food) return;

  $("editId").value = food.id;
  $("foodName").value = food.name;
  $("foodCategory").value = food.category;
  $("foodPrice").value = food.price;
  $("foodImage").value = food.image;
  $("foodDescription").value = food.description;
  $("foodType").value = food.type;
  $("foodAvailable").checked = food.available;

  $("formTitle").textContent = "Edit Food Item";

  $("cancelEdit").hidden = false;

  $("foodForm").scrollIntoView({
    behavior: "smooth"
  });

}

// -----------------------------------------
// ADMIN STATISTICS
// -----------------------------------------

function updateStats() {

  if (!isLoggedIn) return;

  $("totalDishes").textContent = foods.length;

  $("availableDishes").textContent =
    foods.filter(food => food.available).length;

}

// -----------------------------------------
// TABLE QR GENERATOR
// -----------------------------------------

$("generateQR").addEventListener("click", () => {

  if (!isLoggedIn) return;

  if (typeof QRCode === "undefined") {
    alert("QR library could not load. Check your internet connection.");
    return;
  }

  const count = Number($("tableCount").value);

  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 100
  ) {

    alert("Enter a number between 1 and 100.");
    return;

  }

  const container = $("qrContainer");

  container.innerHTML = "";

  for (let i = 1; i <= count; i++) {

    const card = document.createElement("div");
    card.className = "qr-card";

    const heading = document.createElement("h4");

    heading.textContent = `TABLE ${i}`;

    const qrBox = document.createElement("div");
    qrBox.className = "qr-image";

    const url = new URL(window.location.href);

    url.searchParams.delete("admin");
    url.searchParams.set("table", String(i));

    new QRCode(qrBox, {

      text: url.href,

      width: 160,
      height: 160,

      colorDark: "#171714",
      colorLight: "#ffffff",

      correctLevel: QRCode.CorrectLevel.H

    });

    const download = document.createElement("a");

    download.textContent = "Download QR Code";

    download.href = "#";

    download.addEventListener("click", event => {

      event.preventDefault();

      const canvas = qrBox.querySelector("canvas");

      const image = qrBox.querySelector("img");

      const data = canvas
        ? canvas.toDataURL("image/png")
        : image?.src;

      if (!data) return;

      const link = document.createElement("a");

      link.href = data;
      link.download = `table-${i}-qr.png`;

      link.click();

    });

    card.append(heading, qrBox, download);

    container.appendChild(card);

  }

  container.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

});

// -----------------------------------------
// START APPLICATION
// -----------------------------------------

initialize();
