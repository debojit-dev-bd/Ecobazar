// EcoBazar interactions: slider, search popup, drawers and mobile navigation.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Hero slider
const slides = $$('.hero-slide');
const dots = $$('#sliderDots button');
let currentSlide = 0;
let sliderTimer;

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('active', i === currentSlide));
  dots.forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));
}
function restartSlider() {
  clearInterval(sliderTimer);
  sliderTimer = setInterval(() => showSlide(currentSlide + 1), 5000);
}
$('#prevSlide').addEventListener('click', () => { showSlide(currentSlide - 1); restartSlider(); });
$('#nextSlide').addEventListener('click', () => { showSlide(currentSlide + 1); restartSlider(); });
dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); restartSlider(); }));
restartSlider();

// Search popup
const searchModal = $('#searchModal');
function openSearch() {
  searchModal.classList.add('open');
  searchModal.setAttribute('aria-hidden', 'false');
  setTimeout(() => $('input[type="search"]', searchModal).focus(), 100);
}
function closeSearch() {
  searchModal.classList.remove('open');
  searchModal.setAttribute('aria-hidden', 'true');
}
$('#searchOpenBtn').addEventListener('click', openSearch);
$$('[data-close="searchModal"]').forEach(btn => btn.addEventListener('click', closeSearch));
searchModal.addEventListener('click', e => { if (e.target === searchModal) closeSearch(); });
$('#desktopSearchForm').addEventListener('submit', e => { e.preventDefault(); openSearch(); });
$('#popupSearchForm').addEventListener('submit', e => {
  e.preventDefault();
  const query = $('input', e.currentTarget).value.trim();
  if (query) alert(`Search for: ${query}`);
});

// Side drawers
const drawerBackdrop = $('#drawerBackdrop');
const drawers = [$('#wishlistDrawer'), $('#cartDrawer')];
function closeDrawers() {
  drawers.forEach(drawer => drawer.classList.remove('open'));
  drawerBackdrop.classList.remove('open');
  drawers.forEach(drawer => drawer.setAttribute('aria-hidden', 'true'));
}
function openDrawer(drawer) {
  closeDrawers();
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  drawerBackdrop.classList.add('open');
}
$('#wishlistOpenBtn').addEventListener('click', () => openDrawer($('#wishlistDrawer')));
$('#cartOpenBtn').addEventListener('click', () => openDrawer($('#cartDrawer')));
drawerBackdrop.addEventListener('click', closeDrawers);
$$('.drawer-close').forEach(btn => btn.addEventListener('click', closeDrawers));
$$('.drawer-continue').forEach(btn => btn.addEventListener('click', closeDrawers));

// Mobile menu and tabs
const mobileMenu = $('#mobileMenu');
const menuBackdrop = $('#menuBackdrop');
function openMenu() {
  mobileMenu.classList.add('open');
  menuBackdrop.classList.add('open');
  mobileMenu.setAttribute('aria-hidden', 'false');
}
function closeMenu() {
  mobileMenu.classList.remove('open');
  menuBackdrop.classList.remove('open');
  mobileMenu.setAttribute('aria-hidden', 'true');
}
$('#mobileMenuBtn').addEventListener('click', openMenu);
$('#mobileMenuClose').addEventListener('click', closeMenu);
menuBackdrop.addEventListener('click', closeMenu);
$$('.menu-tab').forEach(tab => tab.addEventListener('click', () => {
  $$('.menu-tab').forEach(item => item.classList.toggle('active', item === tab));
  $$('.menu-panel').forEach(panel => panel.classList.remove('active'));
  $(`#${tab.dataset.tab}Panel`).classList.add('active');
}));

// Keep desktop and mobile language/currency selectors in sync.
function syncSelects(first, second) {
  const a = $(first), b = $(second);
  if (!a || !b) return;
  a.addEventListener('change', () => { b.value = a.value; });
  b.addEventListener('change', () => { a.value = b.value; });
}
syncSelects('#desktopLanguage', '#mobileLanguage');
syncSelects('#desktopCurrency', '#mobileCurrency');

// Escape key closes any open overlay.
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeSearch();
    closeDrawers();
    closeMenu();
  }
});
// =====================================
// PRODUCT DATABASE
// =====================================
const products = [

    // VEGETABLES
    { id: 1, name: "Chinese Cabbage", category: "Vegetable", price: 14.99, image: "cabbage.jpg", rating: 4, badge: "Fresh" },
    { id: 2, name: "Green Lettuce", category: "Vegetable", price: 12.99, image: "lettuce.jpg", rating: 5 },
    { id: 3, name: "Green Chilli", category: "Vegetable", price: 8.99, image: "chilli.jpg", rating: 4 },
    { id: 4, name: "Sweet Corn", category: "Vegetable", price: 14.99, image: "corn.jpg", rating: 4 },
    { id: 5, name: "Eggplant", category: "Vegetable", price: 10.99, image: "eggplant.jpg", rating: 5 },
    { id: 6, name: "Red Capsicum", category: "Vegetable", price: 16.99, image: "capsicum.jpg", rating: 4 },
    { id: 7, name: "Red Tomatoes", category: "Vegetable", price: 9.99, image: "tomato.jpg", rating: 5 },
    { id: 8, name: "Fresh Cauliflower", category: "Vegetable", price: 13.99, image: "cauliflower.jpg", rating: 4 },
    { id: 9, name: "Big Potatoes", category: "Vegetable", price: 7.99, image: "potato.jpg", rating: 5 },
    { id: 10, name: "Fresh Carrot", category: "Vegetable", price: 8.99, image: "carrot.jpg", rating: 4 },

    // FRUITS
    { id: 11, name: "Green Apple", category: "Fruit", price: 14.99, image: "apple.jpg", rating: 5, badge: "Popular" },
    { id: 12, name: "Indian Malta", category: "Fruit", price: 12.99, image: "malta.jpg", rating: 4 },
    { id: 13, name: "Fresh Mango", category: "Fruit", price: 18.99, image: "mango.jpg", rating: 5 },
    { id: 14, name: "Sweet Orange", category: "Fruit", price: 11.99, image: "orange.jpg", rating: 4 },
    { id: 15, name: "Fresh Strawberry", category: "Fruit", price: 19.99, image: "strawberry.jpg", rating: 5 },

    // FISH
    { id: 16, name: "Fresh Salmon", category: "Fish", price: 25.99, image: "salmon.jpg", rating: 5 },
    { id: 17, name: "Fresh Tilapia", category: "Fish", price: 16.99, image: "tilapia.jpg", rating: 4 },
    { id: 18, name: "Fresh Shrimp", category: "Fish", price: 22.99, image: "shrimp.jpg", rating: 5 },

    // MEAT
    { id: 19, name: "Chicken Breast", category: "Meat", price: 19.99, image: "chicken.jpg", rating: 5 },
    { id: 20, name: "Fresh Beef", category: "Meat", price: 29.99, image: "beef.jpg", rating: 4 },
    { id: 21, name: "Fresh Mutton", category: "Meat", price: 32.99, image: "mutton.jpg", rating: 5 },

    // DAIRY
    { id: 22, name: "Fresh Milk", category: "Dairy", price: 5.99, image: "milk.jpg", rating: 5 },
    { id: 23, name: "Cheddar Cheese", category: "Dairy", price: 12.99, image: "cheese.jpg", rating: 4 },

    // OTHER
    { id: 24, name: "Organic Honey", category: "Other", price: 15.99, image: "honey.jpg", rating: 5 }
    

];


// =====================================
// VARIABLES
// =====================================

const productsGrid = document.getElementById("productsGrid");

const categoryButtons = document.querySelectorAll(".category-btn");

const categoryTitle = document.getElementById("categoryTitle");

const productCount = document.getElementById("productCount");

const productSort = document.getElementById("productSort");

const loadMoreBtn = document.getElementById("loadMoreBtn");

let currentCategory = "All";

let visibleProducts = 10;

let filteredProducts = [...products];

let cart = [];

let wishlist = [];


// =====================================
// PRODUCT IMAGE PATH
// =====================================

function productImage(product) {

    return `./Images/Products/${product.image}`;

}


// =====================================
// STAR RATING
// =====================================

function getStars(rating) {

    return "★".repeat(rating) +
           '<span class="empty">' +
           "★".repeat(5 - rating) +
           "</span>";

}


// =====================================
// PRODUCT CARD
// =====================================

function createProductCard(product) {

    const isWishlisted = wishlist.some(
        item => item.id === product.id
    );

    return `

        <div class="product-card"
             data-id="${product.id}"
             data-name="${product.name}"
             data-price="${product.price}"
             data-category="${product.category}"
             data-image="${productImage(product)}">

            <div class="product-image">

                ${product.badge ? `
                    <span class="product-badge">
                        ${product.badge}
                    </span>
                ` : ""}

                <img
                    src="${productImage(product)}"
                    alt="${product.name}"
                    loading="lazy"
                >

                <div class="product-hover">

                    <button class="wishlist-btn ${isWishlisted ? "active" : ""}"
                            aria-label="Add to wishlist">

                        <i class="bi ${isWishlisted ? "bi-heart-fill" : "bi-heart"}"></i>

                    </button>

                    <button class="quick-view-btn"
                            aria-label="Quick view">

                        <i class="bi bi-eye"></i>

                    </button>

                </div>

            </div>

            <div class="product-info">

                <p>${product.name}</p>

                <strong>$${product.price.toFixed(2)}</strong>

                <div class="product-bottom">

                    <span class="stars">
                        ${getStars(product.rating)}
                    </span>

                    <button class="add-cart-btn"
                            aria-label="Add to cart">

                        <i class="bi bi-bag"></i>

                    </button>

                </div>

            </div>

        </div>

    `;

}


// =====================================
// RENDER PRODUCTS
// =====================================

function renderProducts() {

    const visible = filteredProducts.slice(0, visibleProducts);

    productsGrid.innerHTML = visible.map(createProductCard).join("");

    productCount.textContent =
        `Showing ${visible.length} of ${filteredProducts.length} products`;

    loadMoreBtn.style.display =
        visible.length < filteredProducts.length ? "block" : "none";

}


// =====================================
// CATEGORY FILTER
// =====================================

function filterProducts(category) {

    currentCategory = category;

    visibleProducts = 10;

    categoryButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.category === category
        );

    });

    if (category === "All") {

        filteredProducts = [...products];

        categoryTitle.textContent = "All Products";

    } else {

        filteredProducts = products.filter(
            product => product.category === category
        );

        categoryTitle.textContent = category + " Products";

    }

    sortProducts();

    renderProducts();

}


categoryButtons.forEach(button => {

    button.addEventListener("click", function () {

        filterProducts(this.dataset.category);

    });

});


// =====================================
// PRODUCT SORTING
// =====================================

function sortProducts() {

    const sortValue = productSort.value;

    if (sortValue === "low") {

        filteredProducts.sort((a, b) => a.price - b.price);

    } else if (sortValue === "high") {

        filteredProducts.sort((a, b) => b.price - a.price);

    } else if (sortValue === "name") {

        filteredProducts.sort((a, b) =>
            a.name.localeCompare(b.name)
        );

    } else {

        filteredProducts.sort((a, b) => a.id - b.id);

    }

}

productSort.addEventListener("change", function () {

    sortProducts();

    visibleProducts = 10;

    renderProducts();

});


// =====================================
// LOAD MORE
// =====================================

loadMoreBtn.addEventListener("click", function () {

    visibleProducts += 10;

    renderProducts();

});


// =====================================
// VARIETY PRODUCTS
// =====================================

function renderMiniProducts(elementId, ids) {

    const container = document.getElementById(elementId);

    container.innerHTML = ids.map(id => {

        const product = products.find(
            item => item.id === id
        );

        if (!product) return "";

        return `

            <div class="mini-product"
                 data-id="${product.id}">

                <img src="${productImage(product)}"
                     alt="${product.name}"
                     loading="lazy">

                <div class="mini-info">

                    <p>${product.name}</p>

                    <strong>$${product.price.toFixed(2)}</strong>

                    <span class="stars">
                        ${getStars(product.rating)}
                    </span>

                </div>

                <button class="mini-cart add-cart-btn"
                        aria-label="Add to cart">

                    <i class="bi bi-bag"></i>

                </button>

            </div>

        `;

    }).join("");

}

renderMiniProducts("hotDeals", [1, 12, 7]);

renderMiniProducts("bestSellers", [5, 6, 13]);

renderMiniProducts("topRated", [9, 4, 8]);


// =====================================
// PRODUCT POPUP
// =====================================

const productModal = document.getElementById("productModal");

const modalImage = document.getElementById("modalProductImage");

const modalName = document.getElementById("modalProductName");

const modalPrice = document.getElementById("modalProductPrice");

const modalCategory = document.getElementById("modalCategory");

const quantityValue = document.getElementById("quantityValue");

let selectedProduct = null;

let quantity = 1;


function openProductModal(product) {

    selectedProduct = product;

    quantity = 1;

    modalImage.src = productImage(product);

    modalName.textContent = product.name;

    modalPrice.textContent = "$" + product.price.toFixed(2);

    modalCategory.textContent = product.category;

    quantityValue.textContent = quantity;

    const isWishlisted = wishlist.some(
        item => item.id === product.id
    );

    document.getElementById("modalWishlist").classList.toggle(
        "active",
        isWishlisted
    );

    document.getElementById("modalWishlist").innerHTML =
        `<i class="bi ${isWishlisted ? "bi-heart-fill" : "bi-heart"}"></i>`;

    productModal.classList.add("active");

    document.body.style.overflow = "hidden";

}


function closeProductModal() {

    productModal.classList.remove("active");

    document.body.style.overflow = "";

}


document.getElementById("closeProductModal")
    .addEventListener("click", closeProductModal);


productModal.addEventListener("click", function (e) {

    if (e.target === productModal) {

        closeProductModal();

    }

});


// =====================================
// QUANTITY
// =====================================

document.getElementById("quantityPlus")
    .addEventListener("click", function () {

        quantity++;

        quantityValue.textContent = quantity;

    });


document.getElementById("quantityMinus")
    .addEventListener("click", function () {

        if (quantity > 1) {

            quantity--;

            quantityValue.textContent = quantity;

        }

    });


// =====================================
// CART
// =====================================

function addToCart(product, amount = 1) {

    const existing = cart.find(
        item => item.id === product.id
    );

    if (existing) {

        existing.quantity += amount;

    } else {

        cart.push({

            ...product,

            quantity: amount

        });

    }

    updateCart();

    showToast(product.name + " added to cart!");

}


function updateCart() {

    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const cartCount = document.getElementById("cartCount");

    const cartTotal = document.getElementById("cartTotal");

    if (cartCount) cartCount.textContent = totalItems;

    if (cartTotal) cartTotal.textContent =
        "$" + totalPrice.toFixed(2);

}


document.getElementById("modalAddCart")
    .addEventListener("click", function () {

        if (!selectedProduct) return;

        addToCart(selectedProduct, quantity);

        closeProductModal();

    });


document.getElementById("modalBuyNow")
    .addEventListener("click", function () {

        if (!selectedProduct) return;

        addToCart(selectedProduct, quantity);

        closeProductModal();

        showToast("Added to cart. Checkout is not connected yet.");

    });


// =====================================
// WISHLIST
// =====================================

function toggleWishlist(product) {

    const index = wishlist.findIndex(
        item => item.id === product.id
    );

    if (index !== -1) {

        wishlist.splice(index, 1);

        showToast("Removed from wishlist");

    } else {

        wishlist.push(product);

        showToast("Added to wishlist!");

    }

    renderProducts();

    renderMiniProducts("hotDeals", [1, 12, 7]);

    renderMiniProducts("bestSellers", [5, 6, 13]);

    renderMiniProducts("topRated", [9, 4, 8]);

    if (selectedProduct) {

        const isWishlisted = wishlist.some(
            item => item.id === selectedProduct.id
        );

        document.getElementById("modalWishlist").classList.toggle(
            "active", isWishlisted
        );

    }

}


// =====================================
// EVENT DELEGATION
// =====================================

document.addEventListener("click", function (e) {

    const card = e.target.closest(".product-card, .mini-product");

    if (!card) return;

    const productId = Number(card.dataset.id);

    const product = products.find(
        item => item.id === productId
    );

    if (!product) return;

    // Wishlist
    if (e.target.closest(".wishlist-btn")) {

        e.stopPropagation();

        toggleWishlist(product);

        return;

    }

    // Cart
    if (e.target.closest(".add-cart-btn, .mini-cart")) {

        e.stopPropagation();

        addToCart(product);

        return;

    }

    // Quick View
    openProductModal(product);

});


// Modal Wishlist

document.getElementById("modalWishlist")
    .addEventListener("click", function () {

        if (selectedProduct) {

            toggleWishlist(selectedProduct);

        }

    });


// =====================================
// TOAST
// =====================================

let toastTimer;

function showToast(message) {

    const toast = document.getElementById("productToast");

    toast.querySelector("span").textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


// =====================================
// SCROLL REVEAL
// =====================================

const revealObserver = new IntersectionObserver(

    (entries, observer) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("show");

                observer.unobserve(entry.target);

            }

        });

    },

    { threshold: 0.12 }

);

document.querySelectorAll(".reveal").forEach(element => {

    revealObserver.observe(element);

});


// =====================================
// KEYBOARD
// =====================================

document.addEventListener("keydown", function (e) {

    if (e.key === "Escape") {

        closeProductModal();

    }

});


// =====================================
// INITIAL RENDER
// =====================================

filterProducts("All");

updateCart();
// =====================================
// SPECIAL DEAL COUNTDOWN TIMER
// =====================================

// Change the offer ending date here
const offerEndDate = new Date("2026-12-31T23:59:59").getTime();

const daysElement = document.getElementById("dealDays");
const hoursElement = document.getElementById("dealHours");
const minutesElement = document.getElementById("dealMinutes");
const secondsElement = document.getElementById("dealSeconds");

const expiredMessage = document.getElementById("dealExpired");
const shopButton = document.querySelector(".deal-shop-button");

function updateDealTimer() {

    const currentTime = new Date().getTime();

    const distance = offerEndDate - currentTime;

    if (distance <= 0) {

        daysElement.textContent = "00";
        hoursElement.textContent = "00";
        minutesElement.textContent = "00";
        secondsElement.textContent = "00";

        expiredMessage.style.display = "block";
        shopButton.style.display = "none";

        clearInterval(dealInterval);

        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));

    const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );

    const minutes = Math.floor(
        (distance % (1000 * 60 * 60)) / (1000 * 60)
    );

    const seconds = Math.floor(
        (distance % (1000 * 60)) / 1000
    );

    daysElement.textContent = String(days).padStart(2, "0");
    hoursElement.textContent = String(hours).padStart(2, "0");
    minutesElement.textContent = String(minutes).padStart(2, "0");
    secondsElement.textContent = String(seconds).padStart(2, "0");

}

updateDealTimer();

const dealInterval = setInterval(updateDealTimer, 1000);

/* =========================
   FEATURED PRODUCTS
========================= */

const featuredGrid = document.getElementById("featuredGrid");

// Selected products from the existing products array
const featuredIDs = [11, 12, 1, 2, 5];

const featuredProducts = featuredIDs
    .map(id => products.find(product => product.id === id))
    .filter(Boolean);


function renderFeaturedProducts() {

    featuredGrid.innerHTML = featuredProducts.map(product => {

        const stars =
            "★".repeat(product.rating) +
            '<span class="empty">' +
            "★".repeat(5 - product.rating) +
            "</span>";

        return `
            <div class="featured-card" data-id="${product.id}">

                <div class="featured-image">

                    ${product.badge ? `
                        <span class="featured-badge">
                            ${product.badge}
                        </span>
                    ` : ""}

                    <img src="${productImage(product)}"
                         alt="${product.name}"
                         loading="lazy">

                    <div class="featured-hover-actions">

                        <button type="button"
                            class="featured-wishlist"
                            aria-label="Wishlist">
                            <i class="bi bi-heart"></i>
                        </button>

                        <button type="button"
                            class="featured-view"
                            aria-label="Quick view">
                            <i class="bi bi-eye"></i>
                        </button>

                    </div>

                </div>

                <div class="featured-info">

                    <h4>${product.name}</h4>

                    <div class="featured-price">
                        $${Number(product.price).toFixed(2)}
                    </div>

                    <div class="featured-bottom">

                        <div class="featured-stars">
                            ${stars}
                        </div>

                        <button type="button"
                            class="featured-cart-btn"
                            aria-label="Add to cart">
                            <i class="bi bi-bag"></i>
                        </button>

                    </div>

                </div>

            </div>
        `;

    }).join("");

    // Scroll reveal animation
    const observer = new IntersectionObserver(entries => {

        entries.forEach((entry, index) => {

            if (entry.isIntersecting) {

                entry.target.style.transitionDelay =
                    `${index * 100}ms`;

                entry.target.classList.add("show-card");

                observer.unobserve(entry.target);
            }

        });

    }, { threshold: 0.15 });

    document.querySelectorAll(".featured-card")
        .forEach(card => observer.observe(card));
}

renderFeaturedProducts();


/* =========================
   FEATURED PRODUCT ACTIONS
========================= */

featuredGrid.addEventListener("click", function(e) {

    const card = e.target.closest(".featured-card");

    if (!card) return;

    const productID = Number(card.dataset.id);

    const product = products.find(p => p.id === productID);

    if (!product) return;

    // Wishlist
    if (e.target.closest(".featured-wishlist")) {

        e.stopPropagation();

        toggleWishlist(product);

        return;
    }

    // Add to cart
    if (e.target.closest(".featured-cart-btn")) {

        e.stopPropagation();

        addToCart(product, 1);

        return;
    }

    // Quick view
    if (e.target.closest(".featured-view")) {

        e.stopPropagation();

        openProductModal(product);

        return;
    }

    // Clicking anywhere else on the card
    openProductModal(product);

});


/* =========================
   BUY NOW FUNCTIONALITY
========================= */

// Use this instead of any previous modalBuyNow handler.

document.getElementById("modalBuyNow")
    .addEventListener("click", function() {

        if (!selectedProduct) return;

        addToCart(selectedProduct, quantity);

        closeProductModal();

        // Open existing shopping cart drawer
        document.getElementById("cartOpenBtn").click();

    });
// ===================================
// FARM VIDEO HOVER PLAY FUNCTIONALITY
// ===================================

const farmVideo = document.getElementById("farmVideo");

if (farmVideo) {

    // Default video settings
    farmVideo.muted = false;
    farmVideo.defaultMuted = false;
    farmVideo.volume = 1;

    let videoStarted = false;

    // Play Video
    function playFarmVideo() {

        if (farmVideo.paused) {

            farmVideo.play()
                .then(() => {

                    videoStarted = true;

                    console.log("Video is playing!");

                })
                .catch(error => {

                    console.log(
                        "Browser blocked autoplay. Click the video to play.",
                        error
                    );

                });

        }

    }

    // Desktop: Play on Hover
    farmVideo.addEventListener("mouseenter", () => {

        playFarmVideo();

    });

    // Mobile: Play on Touch
    farmVideo.addEventListener("touchstart", () => {

        playFarmVideo();

    }, { passive: true });

    // Click fallback if autoplay is blocked
    farmVideo.addEventListener("click", () => {

        if (farmVideo.paused) {

            playFarmVideo();

        }

    });

    // Keep sound enabled
    farmVideo.addEventListener("volumechange", () => {

        if (farmVideo.muted) {
            farmVideo.muted = false;
        }

    });

}

// =================================
// LATEST NEWS SCROLL ANIMATION
// =================================

const newsCards = document.querySelectorAll(".news-card");

const newsObserver = new IntersectionObserver((entries, observer) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("show-news");

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.15
});

newsCards.forEach(card => {
    newsObserver.observe(card);
});

