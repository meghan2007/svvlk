// ===============================
// SPLASH SCREEN LOGIC
// ===============================
document.addEventListener("DOMContentLoaded", () => {
        const splashScreen = document.getElementById("splash-screen");
    if (splashScreen) {
                const hideSplash = () => {
            splashScreen.style.opacity = "0";
            setTimeout(() => {
                splashScreen.style.display = "none";
                
                // Gate Logic
                if (currentUser) {
                    document.getElementById("store-content").style.display = "block";
                    document.getElementById("login-gate").style.display = "none";
                    if (typeof window.maybeAutoShowCircular === "function") {
                        window.maybeAutoShowCircular();
                    }
                } else {
                    document.getElementById("store-content").style.display = "none";
                    document.getElementById("login-gate").style.display = "flex";
                }
            }, 800);
        };
        // Hide on click OR automatically after 2.5 seconds
        splashScreen.addEventListener("click", hideSplash);
        setTimeout(hideSplash, 2500);
    }
});
const SUPABASE_URL = "https://vlcpdyaitetgyqiawsoj.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZsY3BkeWFpdGV0Z3lxaWF3c29qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc5ODU1MjksImV4cCI6MjEwMzU2MTUyOX0.rYePHXoZgy68see7wNZPz0QyGR7tsM1RdTvsA6BwttU";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ===============================
// MAINTENANCE MODE CHECK
// ===============================
window.customAdminBannerText = "";

async function checkMaintenanceMode() {
    try {
        const { data } = await supabaseClient.from('store_settings').select('*').eq('id', 1).single();
        if (data) {
            if (data.banner_text && data.banner_text.trim() !== "") {
                window.customAdminBannerText = data.banner_text.trim();
                const bContainer = document.getElementById('store-banner-container');
                if (bContainer) bContainer.style.display = 'block';
                if (typeof applyLanguage === 'function') applyLanguage(currentLang);
            }
            
            if (data.maintenance_mode) {
                document.body.innerHTML = `<div style="height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; background: var(--bg-cream, #FBF9F6); color: var(--text-dark, #2A332C); font-family: var(--font-body, sans-serif); padding: 20px;">
                    <h1 style="font-size: 44px; font-family: var(--font-heading, serif); color: var(--primary-forest, #1A3B26); margin-bottom: 20px;">Market Closed</h1>
                    <p style="font-size: 16px; color: var(--text-muted, #5C6E61); max-width: 600px; line-height: 1.6;">We are currently curating our fresh selection and upgrading our systems. SVVLK will reopen shortly. Thank you for your patience.</p>
                </div>
                `;
                return true;
            }
        }
    } catch (e) {
        console.log(e);
    }
    return false;
}

// ===============================
// DARK MODE
// ===============================
const darkModeToggle = document.getElementById('dark-mode-toggle');
if (darkModeToggle) {
    if (localStorage.getItem('dark-mode') === 'enabled') {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️';
    }

    darkModeToggle.addEventListener('click', (e) => {
        e.preventDefault();
        document.body.classList.toggle('dark-mode');
        
        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('dark-mode', 'enabled');
            darkModeToggle.textContent = '☀️';
        } else {
            localStorage.setItem('dark-mode', 'disabled');
            darkModeToggle.textContent = '🌙';
        }
    });
}


// ===============================
// PAYMENT METHOD TOGGLE
// ===============================
const paymentMethodSelect = document.getElementById("payment-method");
const upiSection = document.getElementById("upi-section");
const utrNumberInput = document.getElementById("utr-number");

if (paymentMethodSelect && upiSection) {
    paymentMethodSelect.addEventListener("change", function() {
        if (this.value === "UPI") {
            upiSection.style.display = "block";
            utrNumberInput.required = true;
        } else {
            upiSection.style.display = "none";
            utrNumberInput.required = false;
            utrNumberInput.value = ""; // clear it
        }
    });
}

// ===============================
// SECURITY HELPER
// ===============================
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, function(tag) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag;
    });
}

// ===============================
// SVVLK GROCERY CART
// ===============================

let cart = JSON.parse(localStorage.getItem("svvlk-cart")) || [];
try {
    cart = JSON.parse(localStorage.getItem('svvlk-cart')) || [];
} catch (e) {
    console.error("Cart parsing error, resetting cart");
    localStorage.removeItem('svvlk-cart');
}

function saveCart() {
    localStorage.setItem('svvlk-cart', JSON.stringify(cart));
}


// ===============================
// ADD TO CART
// ===============================

const productsListEl = document.getElementById('products-list');
if (productsListEl) {
productsListEl.addEventListener('click', function(event) {
    if (event.target.classList.contains('add-to-cart')) {
        const productCard = event.target.closest(".product-card");
        const name = productCard.dataset.name;
        const brand = productCard.dataset.brand;
        const size = productCard.dataset.size;
        const price = Number(productCard.dataset.price);

        if (price <= 0) {
            showToast("Price not added for this product yet.", "warning");
            return;
        }

        const productId = name + "-" + brand + "-" + size;
        const existingProduct = cart.find(item => item.id === productId);

        if (existingProduct) {
            existingProduct.quantity++;
        } else {
            cart.push({ id: productId, name, brand, size, price, quantity: 1 });
        }

        updateCart();
        showToast(brand + " " + name + " added to cart!", "success");
    }
});
}


// ===============================
// UPDATE CART
// ===============================

function updateCart() {

    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");
    if (!cartItems || !cartCount || !cartTotal) return;

    cartItems.innerHTML = "";

    let total = 0;
    let totalItems = 0;


    // Empty cart

    if (cart.length === 0) {

        cartItems.innerHTML = "<p>Your cart is empty.</p>";

        cartCount.textContent = "0";
        const floatingCount = document.getElementById("floating-cart-count");
        if (floatingCount) floatingCount.textContent = "0";
        cartTotal.textContent = "0";

        if (document.getElementById("proceed-checkout")) {
            document.getElementById("proceed-checkout").style.display = "none";
        }
        saveCart();
        return;
    }


    // Display products

    cart.forEach(function(item, index) {

        const itemTotal = item.price * item.quantity;

        total += itemTotal;
        totalItems += item.quantity;


        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";


        cartItem.innerHTML = `
            <div>
                <h3>${item.brand} ${item.name}</h3>
                <p>Size: ${item.size}</p>
                <p>Price: ₹${item.price.toLocaleString("en-IN")}</p>
            </div>

            <div>

                <button onclick="decreaseQuantity(${index})">
                    −
                </button>

                <span>
                    ${item.quantity}
                </span>

                <button onclick="increaseQuantity(${index})">
                    +
                </button>

            </div>

            <div>

                <p>
                    ₹${itemTotal.toLocaleString("en-IN")}
                </p>

                <button onclick="removeItem(${index})">
                    <svg class='icon' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><polyline points='3 6 5 6 21 6'></polyline><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'></path><line x1='10' y1='11' x2='10' y2='17'></line><line x1='14' y1='11' x2='14' y2='17'></line></svg> Remove
                </button>

            </div>
        `;


        cartItems.appendChild(cartItem);

    });


    cartCount.textContent = totalItems;
    const floatingCount = document.getElementById("floating-cart-count");
    if (floatingCount) floatingCount.textContent = totalItems;

        cartTotal.textContent = total.toLocaleString("en-IN");

    // Auto-fill UPI amount (Must be raw number, no commas, strictly for UPI apps)
    const upiBtn = document.getElementById("upi-pay-btn");
    if (upiBtn) {
        upiBtn.href = "upi://pay?pa=7569898179@ybl&pn=SVVLK%20Traders&cu=INR&am=" + Number(total).toFixed(2);
    }

    if (document.getElementById("proceed-checkout")) {
        document.getElementById("proceed-checkout").style.display = "inline-block";
    }

    saveCart();
}


// ===============================
// INCREASE QUANTITY
// ===============================

function increaseQuantity(index) {

    cart[index].quantity++;

    updateCart();

}


// ===============================
// DECREASE QUANTITY
// ===============================

function decreaseQuantity(index) {

    if (cart[index].quantity > 1) {

        cart[index].quantity--;

    } else {

        cart.splice(index, 1);

    }

    updateCart();

}


// ===============================
// REMOVE PRODUCT
// ===============================

function removeItem(index) {

    cart.splice(index, 1);

    updateCart();

}


// ===============================
// SEARCH
// ===============================

const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-button");


// Search when button is clicked
if (searchButton) {
    searchButton.addEventListener("click", function() {
        searchProducts();
    });
}

// Search when typing
if (searchInput) {
    searchInput.addEventListener("input", function() {
        searchProducts();
    });
}


const VOICE_SEARCH_SYNONYMS = {
    'బియ్యం': ['rice', 'sona masoori', 'basmati', 'bpt'],
    'సోనా మసూరి': ['sona masoori', 'rice'],
    'బాస్మతి': ['basmati'],
    'biyyam': ['rice', 'sona masoori', 'basmati', 'bpt'],
    'కందిపప్పు': ['toor', 'kandi', 'dal'],
    'కంది': ['toor', 'kandi'],
    'kandi': ['toor', 'kandi'],
    'పెసరపప్పు': ['moong', 'pesara'],
    'pesara': ['moong', 'pesara'],
    'మినపప్పు': ['urad', 'minapa'],
    'minapa': ['urad', 'minapa'],
    'శనగపప్పు': ['chana', 'senaga'],
    'senaga': ['chana', 'senaga'],
    'పుట్నాల': ['fried gram', 'putnala'],
    'పప్పు': ['dal', 'pappu'],
    'pappu': ['dal'],
    'నూనె': ['oil', 'sunflower', 'freedom', 'deepam', 'groundnut'],
    'వంట నూనె': ['oil', 'sunflower', 'freedom'],
    'దీపం నూనె': ['deepam', 'pooja'],
    'nune': ['oil'],
    'పిండి': ['atta', 'flour', 'aashirvaad', 'maida', 'besan'],
    'గోధుమ పిండి': ['atta', 'wheat', 'aashirvaad'],
    'pindi': ['atta', 'flour'],
    'రవ్వ': ['rava', 'sooji', 'idli'],
    'ఉప్పు': ['salt', 'tata'],
    'uppu': ['salt'],
    'చింతపండు': ['tamarind'],
    'chintapandu': ['tamarind'],
    'బెల్లం': ['jaggery', 'bellam'],
    'bellam': ['jaggery'],
    'పంచదార': ['sugar'],
    'చక్కెర': ['sugar'],
    'కారం': ['chilli', 'mirchi'],
    'మిర్చి': ['chilli', 'mirchi'],
    'పసుపు': ['turmeric', 'pasupu'],
    'జీలకర్ర': ['cumin', 'jeera'],
    'ఆవాలు': ['mustard'],
    'ధనియాలు': ['coriander'],
    'పల్లీలు': ['groundnut', 'peanut'],
    'వేరుశెనగ': ['groundnut', 'peanut'],
    'నెయ్యి': ['ghee']
};

function searchProducts() {
    if (!searchInput) return;

    const rawSearch = searchInput.value.toLowerCase().trim();
    const searchText = rawSearch.replace(/[.,!?।]+$/g, '').trim();

    // Build expanded terms list if user typed or spoke a Telugu/transliterated keyword
    let matchTerms = searchText ? [searchText] : [];
    if (searchText) {
        Object.keys(VOICE_SEARCH_SYNONYMS).forEach(key => {
            if (searchText.includes(key)) {
                matchTerms = matchTerms.concat(VOICE_SEARCH_SYNONYMS[key]);
            }
        });
    }

    const products = document.querySelectorAll(".product-card");
    let visibleCount = 0;

    products.forEach(function(product) {
        if (!searchText) {
            product.style.display = "";
            visibleCount++;
            return;
        }
        const productText = (
            product.textContent + " " +
            (product.dataset.name || "") + " " +
            (product.dataset.brand || "") + " " +
            (product.dataset.category || "")
        ).toLowerCase();

        const isMatch = matchTerms.some(term => productText.includes(term));
        if (isMatch) {
            product.style.display = "";
            visibleCount++;
        } else {
            product.style.display = "none";
        }
    });

    return visibleCount;
}

// ===============================
// VOICE SEARCH (ENGLISH & TELUGU)
// ===============================
(function initVoiceSearch() {
    const voiceBtn = document.getElementById("voice-search-btn");
    const voiceStatus = document.getElementById("voice-status");
    if (!voiceBtn || !searchInput) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isListening = false;

    function setListeningUI(active, statusMsg = "") {
        isListening = active;
        if (active) {
            voiceBtn.classList.add("listening");
        } else {
            voiceBtn.classList.remove("listening");
        }
        if (voiceStatus) {
            if (statusMsg) {
                voiceStatus.textContent = statusMsg;
                voiceStatus.style.display = "block";
            } else {
                voiceStatus.style.display = "none";
                voiceStatus.textContent = "";
            }
        }
    }

    if (!SpeechRecognition) {
        voiceBtn.addEventListener("click", () => {
            const msg = (typeof currentLang !== "undefined" && currentLang === "te")
                ? "మీ బ్రౌజర్‌లో వాయిస్ సెర్చ్ సపోర్ట్ లేదు. దయచేసి Chrome ఉపయోగించండి."
                : "Voice search is not supported in this browser. Please try Google Chrome.";
            if (typeof showToast === "function") showToast(msg, "warning");
        });
        return;
    }

    recognition = new SpeechRecognition();
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
        const msg = (typeof currentLang !== "undefined" && currentLang === "te")
            ? "🎙️ వింటున్నాము... మాట్లాడండి (ఉదా: బియ్యం, నూనె, కందిపప్పు)"
            : "🎙️ Listening... Speak now (e.g. Rice, Freedom Oil, Toor Dal)";
        setListeningUI(true, msg);
    };

    recognition.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
        }
        const cleaned = transcript.replace(/[.,!?।]+$/g, "").trim();
        searchInput.value = cleaned;
        const count = searchProducts();

        if (event.results[event.results.length - 1].isFinal) {
            setListeningUI(false, "");
            if (typeof showToast === "function") {
                const msg = (typeof currentLang !== "undefined" && currentLang === "te")
                    ? `🎙️ "${cleaned}" కోసం ${count} సరుకులు దొరికాయి`
                    : `🎙️ Found ${count} item(s) for "${cleaned}"`;
                showToast(msg, count > 0 ? "success" : "warning");
            }
        }
    };

    recognition.onerror = (event) => {
        setListeningUI(false, "");
        let msg = "";
        const isTe = (typeof currentLang !== "undefined" && currentLang === "te");
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
            msg = isTe ? "మైక్రోఫోన్ అనుమతి నిరాకరించబడింది." : "Microphone permission denied. Please allow mic access.";
        } else if (event.error === "no-speech") {
            msg = isTe ? "మాట వినిపించలేదు. మళ్లీ ప్రయత్నించండి." : "No speech detected. Please try again.";
        } else if (event.error !== "aborted") {
            msg = isTe ? "వాయిస్ సెర్చ్ లోపం: " + event.error : "Voice search error: " + event.error;
        }
        if (msg && typeof showToast === "function") showToast(msg, "warning");
    };

    recognition.onend = () => {
        if (isListening) setListeningUI(false, "");
    };

    voiceBtn.addEventListener("click", () => {
        if (isListening) {
            try { recognition.stop(); } catch (e) {}
            setListeningUI(false, "");
            return;
        }
        recognition.lang = (typeof currentLang !== "undefined" && currentLang === "te") ? "te-IN" : "en-IN";
        try {
            recognition.start();
        } catch (e) {
            setListeningUI(false, "");
        }
    });
})();


// ===============================
// SHOP NOW BUTTON
// ===============================

const shopNow = document.getElementById("shop-now");

if (shopNow) {

    shopNow.addEventListener("click", function() {

        document.getElementById("products").scrollIntoView({
            behavior: "smooth"
        });

    });

}


// ===============================
// INITIAL CART
// ===============================

updateCart();
// ===============================
// CATEGORY FILTER
// ===============================

const categoryButtons = document.querySelectorAll(".category-filter");
categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        const selectedCategory = button.dataset.category;
        const allProducts = document.querySelectorAll(".product-card");
        
        allProducts.forEach(product => {
            if (selectedCategory === "all" || product.dataset.category === selectedCategory) {
                product.style.display = "";
            } else {
                product.style.display = "none";
            }
        });
    });
});


// ===============================
// CHECKOUT
// ===============================

const checkoutForm =
    document.getElementById("checkout-form");

if (checkoutForm) {
checkoutForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!currentUser) {
        showToast("You must be logged in to place an order. Please log in first.", "warning");
        document.getElementById("auth-modal").style.display = "flex";
        return;
    }

    event.preventDefault();

    if (cart.length === 0) {
        showToast("Your cart is empty!", "warning");
        return;
    }

    const customerName =
        document.getElementById("customer-name").value;

    const customerPhone = document.getElementById("customer-phone").value;

    if (!/^[6-9]\d{9}$/.test(customerPhone.replace(/\D/g, ""))) {
        showToast("Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8, or 9).", "warning");
        return;
    }

    const customerAddress =
        document.getElementById("customer-address").value;

        const customerCity = document.getElementById("customer-city").value;
    if (!customerCity) {
        showToast("Please select a delivery location.", "warning");
        return;
    }

    // Validate Bulk Locations (NAD, Gopalapatnam)
    const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    if ((customerCity === "NAD" || customerCity === "Gopalapatnam") && totalItemsCount < 5) {
        showToast("Delivery to " + customerCity + " requires a bulk order of at least 5 bags/items.", "warning");
        return;
    }

    const deliveryTime = document.getElementById("delivery-time").value;
    
                const totalAmount = document.getElementById("cart-total").textContent;

    const paymentMethod = document.getElementById("payment-method").value;
    if (!paymentMethod) {
        showToast("Please select a payment method", "warning");
        return;
    }

    // Show Processing Animation
    const paymentOverlay = document.getElementById("payment-overlay");
    if (paymentOverlay) {
        paymentOverlay.style.display = "flex";
        if (paymentMethod === "COD") {
            paymentOverlay.querySelector("h3").textContent = "Confirming Order...";
            paymentOverlay.querySelector("p").textContent = "Preparing for Cash on Delivery";
        } else {
            paymentOverlay.querySelector("h3").textContent = "Verifying UTR...";
            paymentOverlay.querySelector("p").textContent = "Checking transaction ID " + document.getElementById("utr-number").value;
        }
    }
    
    // Simulate 2.5 second bank processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const orderId = "ORD-" + Date.now();
    const finalOrderTotal = window.checkoutFinalTotal || Number(totalAmount.replace(/,/g, ''));
    const utrVal = document.getElementById("utr-number") ? document.getElementById("utr-number").value : null;
    const itemsSnapshot = cart.map(item => ({ ...item }));

    window.lastPlacedOrder = {
        order_id: orderId,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_address: customerAddress,
        customer_city: customerCity,
        delivery_time: deliveryTime,
        payment_method: paymentMethod,
        utr_number: utrVal,
        total_amount: finalOrderTotal,
        items: itemsSnapshot,
        created_at: new Date().toISOString()
    };

    try {
        const { error } = await supabaseClient
            .from('orders')
            .insert([
                {
                    order_id: orderId,
                    user_id: currentUser.id,
                    customer_name: customerName,
                    customer_phone: customerPhone,
                    customer_address: customerAddress,
                    customer_city: customerCity,
                    delivery_time: deliveryTime,
                    payment_method: paymentMethod,
                    utr_number: utrVal,
                    total_amount: finalOrderTotal,
                    items: itemsSnapshot
                }
            ]);

        if (error) throw error;

    } catch (err) {
        console.error("Supabase Error:", err);
        if (paymentOverlay) paymentOverlay.style.display = "none";
        showToast("Error saving order: " + err.message, "warning");
        return; // STOP execution so it doesn't say success!
    }

    if (paymentOverlay) paymentOverlay.style.display = "none";

        // Show Premium Success Overlay
    const successOverlay = document.getElementById("order-success-overlay");
    if (successOverlay) {
        document.getElementById("success-order-id").textContent = "#" + orderId;
        document.getElementById("success-order-total").textContent = "₹" + finalOrderTotal.toLocaleString("en-IN");
        
        successOverlay.style.display = "flex";
        // trigger reflow
        void successOverlay.offsetWidth;
        successOverlay.classList.add("active");
    } else {
        showToast("Order placed successfully!", "success");
    }

    cart = [];
    updateCart();
    checkoutForm.reset();
    const checkoutSection = document.getElementById("checkout");
    if (checkoutSection) checkoutSection.style.display = "none";

});
}



// ===============================
// TOAST NOTIFICATIONS
// ===============================

const toastCheckIcon = `<svg class='icon' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M22 11.08V12a10 10 0 1 1-5.93-9.14'></path><polyline points='22 4 12 14.01 9 11.01'></polyline></svg>`;
const toastWarnIcon = `<svg class='icon' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><circle cx='12' cy='12' r='10'></circle><line x1='12' y1='8' x2='12' y2='12'></line><line x1='12' y1='16' x2='12.01' y2='16'></line></svg>`;

const toastContainer = document.createElement('div');
toastContainer.id = 'toast-container';
document.body.appendChild(toastContainer);

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    const icon = type === 'success' ? toastCheckIcon : toastWarnIcon;
    toast.innerHTML = icon + message;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ===============================
// PROCEED TO CHECKOUT BUTTON
// ===============================

const proceedCheckoutBtn = document.getElementById("proceed-checkout");

if (proceedCheckoutBtn) {
    proceedCheckoutBtn.addEventListener("click", function() {
        document.getElementById("checkout").scrollIntoView({
            behavior: "smooth"
        });
        
        setTimeout(() => {
            document.getElementById("customer-name").focus();
        }, 600);
    });
}

// ===============================
// FETCH PRODUCTS FROM SUPABASE
// ===============================
async function loadProducts() {
    const productsList = document.getElementById('products-list');
    if (!productsList) return;

    try {
        const { data: products, error } = await supabaseClient
            .from('products')
            .select('*');

        if (error) throw error;


        productsList.innerHTML = ''; 

        products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.dataset.category = product.category;
            card.dataset.name = product.name;
            card.dataset.brand = product.brand;
            card.dataset.size = product.size;
            card.dataset.price = product.price;

                        let btnHtml = '<button class="add-to-cart">Add to Cart</button>';
            if (product.is_in_stock === false) {
                btnHtml = '<button disabled style="background: #95a5a6; cursor: not-allowed;">Out of Stock</button>';
                card.style.opacity = '0.6';
            }

            // Check if this product is in favorites
            const favs = Array.isArray(favorites) ? favorites : [];
            const isFav = favs.some(f => f.name === product.name && f.brand === product.brand && f.size === product.size);
            const heartStyle = isFav ? "color: #e74c3c; font-variation-settings: 'FILL' 1;" : "color: #ccc;";

            card.innerHTML = 
                '<div style="position: relative;">' +
                    '<img src="' + escapeHTML(product.image_url || 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=400&q=80') + '" alt="' + escapeHTML(product.name) + '" class="product-image">' +
                    '<div class="fav-btn" data-brand="' + escapeHTML(product.brand) + '" data-name="' + escapeHTML(product.name) + '" data-size="' + escapeHTML(product.size) + '" data-price="' + escapeHTML(String(product.price)) + '" data-img="' + escapeHTML(product.image_url || '') + '" style="position: absolute; top: 10px; right: 10px; background: white; border-radius: 50%; width: 32px; height: 32px; display: flex; justify-content: center; align-items: center; cursor: pointer; box-shadow: 0 2px 5px rgba(0,0,0,0.2); ' + heartStyle + ' font-size: 18px; transition: 0.2s;">' + (isFav ? "❤️" : "🤍") + '</div>' +
                '</div>' +
                '<h3 class="product-title">' + product.brand + '</h3>' +
                '<p>' + product.name + ' - ' + product.size + '</p>' +
                '<p>' + (product.b2bOriginalPriceStr || '') + '₹' + Number(product.price).toLocaleString("en-IN") + '</p>' +
                btnHtml;

            const imgEl = card.querySelector('img');
            const h3El = card.querySelector('h3');
            if (imgEl) {
                imgEl.style.cursor = 'pointer';
                imgEl.onclick = () => openProductModal(product);
            }
            if (h3El) {
                h3El.style.cursor = 'pointer';
                h3El.onclick = () => openProductModal(product);
            }

            productsList.appendChild(card);
        });

        if (typeof applyLanguage === 'function') {
            applyLanguage(currentLang);
        }

    } catch (err) {
        console.error("Error loading products:", err);
        productsList.innerHTML = '<p style="color:red; font-weight:bold;">Error loading products. Make sure your Supabase table is created and RLS is disabled.</p>';
    }
}

// Call on load
checkMaintenanceMode().then((isMaintenance) => {
    if (!isMaintenance) {
        loadProducts();
    }
});
// ===============================
// AUTHENTICATION
// ===============================

let isSignUp = false;
let currentUser = null;

const authModal = document.getElementById("auth-modal");
const loginBtn = document.getElementById("login-btn");
const closeAuth = document.getElementById("close-auth");
const authForm = document.getElementById("auth-form");
const authTitle = document.getElementById("auth-title");
const authSubmit = document.getElementById("auth-submit");
const authToggleText = document.getElementById("auth-toggle-text");



if (loginBtn) { loginBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (currentUser) {
        supabaseClient.auth.signOut().then(() => {
            showToast("Logged out successfully");
            updateAuthState();
        });
    } else {
        authModal.style.display = "flex";
    }
});

if (closeAuth && authModal) {
    closeAuth.addEventListener("click", () => {
        authModal.style.display = "none";
    });
}

if (authForm) {
    authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const emailEl = document.getElementById("auth-email");
        const passwordEl = document.getElementById("auth-password");
        if (!emailEl || !passwordEl) return;
        const email = emailEl.value;
        const password = passwordEl.value;
        
        try {
            const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
            if (error) throw error;

            showToast("Logged in successfully!", "success");
            if (authModal) authModal.style.display = "none";
            updateAuthState();
        } catch (err) {
            showToast(err.message, "warning");
        }
    });
}
}

async function updateAuthState() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    currentUser = session?.user || null;
    
    if (currentUser) {
        // --- 15-DAY INACTIVITY CHECK ---
        try {
            const { data: latestOrder } = await supabaseClient
                .from("orders")
                .select("created_at")
                .eq("user_id", currentUser.id)
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();
                
            if (latestOrder) {
                const orderDate = new Date(latestOrder.created_at);
                const now = new Date();
                const diffTime = Math.abs(now - orderDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                
                                                // Give a 24-hour grace period if the Proprietor just reset their password
                const accountUpdatedDate = new Date(currentUser.updated_at);
                const diffUpdateDays = Math.ceil(Math.abs(now - accountUpdatedDate) / (1000 * 60 * 60 * 24));

                                                const vipEmails = [
                    'vvramu9441@gmail.com',
                    'meghan4167@gmail.com',
                    'svvlktraders@gmail.com',
                    'venkatasunitha85@gmail.com'
                ];
                const isAdmin = currentUser && currentUser.email ? vipEmails.includes(currentUser.email.toLowerCase()) : false;
                
                                if (!isAdmin && diffDays > 15 && diffUpdateDays > 1) {
                    // Scramble their password so they are completely locked out
                    const scrambledPassword = "LOCKED-" + Math.floor(Math.random() * 1000000000) + "-SVVLK";
                    await supabaseClient.auth.updateUser({ password: scrambledPassword });
                    
                    // Log them out
                    await supabaseClient.auth.signOut();
                    currentUser = null;
                    showToast("Your session expired due to 15 days of inactivity. Please log in again.", "warning");
                    setTimeout(() => {
                        const authModal = document.getElementById("auth-modal");
                        if (authModal) authModal.style.display = "flex";
                    }, 1500);
                }
            }
        } catch (err) {
            console.error("Error checking inactivity timeout:", err);
        }
    }

        if (currentUser) {
        // Reveal store if they just logged in from the gate
        const storeContent = document.getElementById("store-content");
        const loginGate = document.getElementById("login-gate");
        if (storeContent && loginGate) {
            storeContent.style.display = "block";
            loginGate.style.display = "none";
            if (typeof window.maybeAutoShowCircular === "function") {
                window.maybeAutoShowCircular();
            }
        }

        if (loginBtn) loginBtn.innerHTML = "Logout";
        
        if (document.getElementById("my-profile-btn")) document.getElementById("my-profile-btn").style.display = "inline-block";
        
        // Auto-fill checkout form
        supabaseClient.from("profiles").select("*").eq("id", currentUser.id).maybeSingle().then(({data}) => {
            if (data) {
                const cName = document.getElementById("customer-name");
                const cPhone = document.getElementById("customer-phone");
                const cAddress = document.getElementById("customer-address");
                const cCity = document.getElementById("customer-city");
                if (cName) cName.value = data.full_name || "";
                if (cPhone) cPhone.value = data.phone || "";
                if (cAddress) cAddress.value = data.address || "";
                if (cCity) cCity.value = data.city || "";
            }
        });
        
        const nameInput = document.getElementById("customer-name");
        if (nameInput && !nameInput.value) {
            const googleName = currentUser.user_metadata?.full_name || currentUser.user_metadata?.name;
            if (googleName) {
                nameInput.value = googleName;
            } else if (currentUser.email) {
                nameInput.value = currentUser.email.split('@')[0];
            }
        }
        if (typeof applyLanguage === 'function') applyLanguage(currentLang);
    } else {
        const storeContent = document.getElementById("store-content");
        const loginGate = document.getElementById("login-gate");
        if (storeContent && loginGate) {
            storeContent.style.display = "none";
            loginGate.style.display = "flex";
        }
        const profBtn = document.getElementById("my-profile-btn");
        if (profBtn) profBtn.style.display = "none";
        if (loginBtn) loginBtn.innerHTML = "Login";
        if (typeof applyLanguage === 'function') applyLanguage(currentLang);
    }
}

updateAuthState();

// ===============================
// MY ORDERS HISTORY
// ===============================

const myOrdersBtn = document.getElementById("profile-view-orders-btn");
const ordersModal = document.getElementById("orders-modal");
const closeOrders = document.getElementById("close-orders");
const ordersList = document.getElementById("orders-list");

if (myOrdersBtn) {
    myOrdersBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        
        // Hide profile modal when opening orders modal
        const profModal = document.getElementById("profile-modal");
        if (profModal) profModal.style.display = "none";

        ordersModal.style.display = "flex";
        ordersList.innerHTML = "<p>Loading your past orders...</p>";

        try {
            const { data, error } = await supabaseClient
                .from('orders')
                .select('*')
                .order('order_id', { ascending: false });

            if (error) throw error;


            if (!data || data.length === 0) {
                ordersList.innerHTML = "<p>You haven't placed any orders yet!</p>";
                return;
            }

            window.cachedOrdersList = data;
            ordersList.innerHTML = "";
            data.forEach((order, orderIdx) => {
                const card = document.createElement("div");
                card.className = "order-history-card";
                
                // Format items safely
                let itemsText = "Items: ";
                if (order.items && Array.isArray(order.items)) {
                    itemsText += order.items.map(item => item.quantity + "x " + item.brand + " " + item.name).join(", ");
                } else {
                    itemsText += "Details unavailable";
                }

                let statusClass = "status-pending";
                let statusText = order.status || "Pending";
                if (statusText.toLowerCase() === "shipped") statusClass = "status-shipped";
                if (statusText.toLowerCase() === "delivered") statusClass = "status-delivered";

                                let step = 1;
                if (statusText.toLowerCase() === "shipped") step = 2;
                if (statusText.toLowerCase() === "delivered") step = 3;

                card.innerHTML = `
                    <div class="order-history-header">
                        <div>
                            <span class="order-history-id">Order #${escapeHTML(order.order_id)}</span>
                        </div>
                        <span class="order-history-amount">₹${Number(order.total_amount).toLocaleString("en-IN")}</span>
                    </div>
                    
                    <div class="tracking-wrapper">
                        <div class="track-step ${step >= 1 ? "active" : ""}">
                            <div class="track-dot"></div>
                            <div class="track-label">Placed</div>
                        </div>
                        <div class="track-line ${step >= 2 ? "active" : ""}"></div>
                        <div class="track-step ${step >= 2 ? "active" : ""}">
                            <div class="track-dot"></div>
                            <div class="track-label">Packed</div>
                        </div>
                        <div class="track-line ${step >= 3 ? "active" : ""}"></div>
                        <div class="track-step ${step >= 3 ? "active" : ""}">
                            <div class="track-dot"></div>
                            <div class="track-label">Delivered</div>
                        </div>
                    </div>

                    <div style="font-size: 13px; color: var(--text-muted); margin-bottom: 8px;">Delivered to: ${escapeHTML(order.customer_address)}</div>
                    <div class="order-history-items" style="font-size: 13px;">${escapeHTML(itemsText)}</div>
                    <div class="order-card-actions">
                        <button type="button" class="order-bill-btn" onclick="openInvoiceModal(window.cachedOrdersList[${orderIdx}])">🧾 Bill / PDF</button>
                        <button type="button" class="order-wa-btn" onclick="sendOrderBillToWhatsApp(window.cachedOrdersList[${orderIdx}])">💬 WhatsApp Bill</button>
                    </div>`;

                ordersList.appendChild(card);
            });

        } catch (err) {
            console.error("Error fetching orders:", err);
            ordersList.innerHTML = "<p style='color:red;'>Failed to load orders.</p>";
        }
    });
}

if (closeOrders) {
    closeOrders.addEventListener("click", () => {
        ordersModal.style.display = "none";
    });
}

// ===============================
// USER PROFILE LOGIC
// ===============================
const navProfileBtn = document.getElementById("my-profile-btn");
const profileModal = document.getElementById("profile-modal");
const closeProfileBtn = document.querySelector(".close-profile-modal");
const profileForm = document.getElementById("profile-form");

if (navProfileBtn && profileModal) {
    navProfileBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        profileModal.style.display = "flex";
        
        // Load existing profile data
        if (currentUser) {
            const { data } = await supabaseClient.from("profiles").select("*").eq("id", currentUser.id).maybeSingle();
            if (data) {
                document.getElementById("prof-name").value = data.full_name || "";
                document.getElementById("prof-phone").value = data.phone || "";
                document.getElementById("prof-address").value = data.address || "";
                document.getElementById("prof-city").value = data.city || "";
            }
        }
        document.getElementById("prof-wholesale").checked = localStorage.getItem("svvlk-is-b2b") === "true";
    });

}

if (closeProfileBtn && profileModal) {
    closeProfileBtn.addEventListener("click", () => {
        profileModal.style.display = "none";
    });
}

if (profileForm) {
    profileForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!currentUser) return;

        const isB2B = document.getElementById("prof-wholesale").checked;
        localStorage.getItem("svvlk-is-b2b") !== (isB2B ? "true" : "false") && localStorage.setItem("svvlk-is-b2b", isB2B ? "true" : "false");
        if(typeof updateB2BUI === "function") updateB2BUI();
        if (typeof loadProducts === "function") loadProducts();

        const profileData = {
            id: currentUser.id,
            full_name: document.getElementById("prof-name").value,
            phone: document.getElementById("prof-phone").value,
            address: document.getElementById("prof-address").value,
            city: document.getElementById("prof-city").value
        };

        const { error } = await supabaseClient.from("profiles").upsert([profileData]);
        if (error) {
            showToast("Error saving profile: " + error.message, "warning");
        } else {
            showToast("Profile saved successfully!", "success");
            profileModal.style.display = "none";
            
            // Auto-fill checkout form immediately
            document.getElementById("customer-name").value = profileData.full_name;
            document.getElementById("customer-phone").value = profileData.phone;
            document.getElementById("customer-address").value = profileData.address;
            document.getElementById("customer-city").value = profileData.city;
        }
    });
}

// ===============================
// PWA SERVICE WORKER (App Installation)
// ===============================
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(() => {
    console.log("Service Worker Registered");
  });
}

// Order Success Overlay Listeners
document.addEventListener("DOMContentLoaded", () => {
    const successOverlay = document.getElementById("order-success-overlay");
    const trackBtn = document.getElementById("success-track-btn");
    const continueBtn = document.getElementById("success-continue-btn");

    if (continueBtn) {
        continueBtn.addEventListener("click", () => {
            successOverlay.classList.remove("active");
            setTimeout(() => {
                successOverlay.style.display = "none";
                document.getElementById('products').scrollIntoView({behavior: 'smooth'});
            }, 500);
        });
    }

    if (trackBtn) {
        trackBtn.addEventListener("click", () => {
            successOverlay.classList.remove("active");
            setTimeout(() => {
                successOverlay.style.display = "none";
                const myOrdersBtn = document.getElementById("profile-view-orders-btn");
                if (myOrdersBtn) {
                    // Open Profile/Orders Modal
                    const profModal = document.getElementById("profile-modal");
                    if (profModal) profModal.style.display = "none";
                    
                    const ordersModal = document.getElementById("orders-modal");
                    if (ordersModal) ordersModal.style.display = "flex";
                    
                    myOrdersBtn.click();
                }
            }, 500);
        });
    }
});

// WhatsApp Password Request Logic
document.addEventListener("DOMContentLoaded", () => {
    const showRequestForm = document.getElementById("show-request-form");
    const requestForm = document.getElementById("request-access-form");
    const sendRequestBtn = document.getElementById("send-request-btn");

    if (showRequestForm && requestForm) {
        showRequestForm.addEventListener("click", (e) => {
            e.preventDefault();
            requestForm.style.display = requestForm.style.display === "none" ? "block" : "none";
        });
    }

    if (sendRequestBtn) {
        sendRequestBtn.addEventListener("click", () => {
            const email = document.getElementById("request-email").value.trim();
            if (!email || !email.includes("@")) {
                showToast("Please enter a valid Email ID", "warning");
                return;
            }
            const text = "Hi Proprietor! I would like to register for an account at SVVLK Traders. My Email ID is: " + email;
                        const waLink = "https://wa.me/919441825349?text=" + encodeURIComponent(text);
            
            // Try saving to DB silently
                        const generatedPassword = "SVVLK" + Math.floor(1000 + Math.random() * 9000);
            
            // Try saving to DB silently
            supabaseClient.from('access_requests').insert([{ email: email, password: generatedPassword }]).then(({error}) => {
                if (error) console.error("Could not save request to DB:", error);
                
                // Open WhatsApp regardless
                window.open(waLink, "_blank");
                
                // Clear the form
                document.getElementById("request-email").value = "";
                requestForm.style.display = "none";
            });
        });
    }
});

// ===============================
// LOGIN GATE LOGIC
// ===============================
document.addEventListener("DOMContentLoaded", () => {
    const gateForm = document.getElementById("gate-auth-form");
    if (gateForm) {
        gateForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const email = document.getElementById("gate-email").value;
            const password = document.getElementById("gate-password").value;
            
            try {
                const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
                if (error) throw error;
        
                showToast("Logged in successfully!", "success");
                updateAuthState();
            } catch (err) {
                showToast(err.message, "warning");
            }
        });
    }

    const gateRequestBtn = document.getElementById("gate-request-btn");
    const gateRequestForm = document.getElementById("gate-request-form");
    if (gateRequestBtn && gateRequestForm) {
        gateRequestBtn.addEventListener("click", (e) => {
            e.preventDefault();
            gateRequestForm.style.display = gateRequestForm.style.display === "none" ? "block" : "none";
        });
    }

    const gateSendBtn = document.getElementById("gate-send-request");
    if (gateSendBtn) {
        gateSendBtn.addEventListener("click", () => {
            const email = document.getElementById("gate-request-email").value.trim();
            if (!email || !email.includes("@")) {
                showToast("Please enter a valid Email ID", "warning");
                return;
            }
            const text = "Hi Proprietor! I would like to register for an account at SVVLK Traders. My Email ID is: " + email;
            const waLink = "https://wa.me/919441825349?text=" + encodeURIComponent(text);
            
            supabaseClient.from('access_requests').insert([{ email: email }]).then(() => {
                window.open(waLink, "_blank");
                document.getElementById("gate-request-email").value = "";
                gateRequestForm.style.display = "none";
            });
        });
    }
});
window.openProductModal = function(product) {
    const pmImg = document.getElementById('pm-image');
    const pmBrand = document.getElementById('pm-brand');
    const pmTitle = document.getElementById('pm-title');
    const pmSize = document.getElementById('pm-size');
    const pmPrice = document.getElementById('pm-price');
    const pmModal = document.getElementById('product-modal');
    if (pmImg) pmImg.src = product.image_url || 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=400&q=80';
    if (pmBrand) pmBrand.innerText = product.brand;
    if (pmTitle) {
        const teName = (typeof currentLang !== 'undefined' && currentLang === 'te' && typeof getTeluguProductName === 'function')
            ? getTeluguProductName(product.name, product.brand, product.category)
            : '';
        pmTitle.innerText = teName ? `${product.name} (${teName})` : product.name;
    }
    if (pmSize) pmSize.innerText = product.size;
    if (pmPrice) pmPrice.innerText = Number(product.price).toLocaleString("en-IN");
    
    const btn = document.getElementById('pm-add-btn');
    if (btn) {
        btn.onclick = () => {
            const price = Number(product.price);
            if (price <= 0) {
                showToast("Price not added for this product yet.", "warning");
                return;
            }
            const productId = product.name + "-" + product.brand + "-" + product.size;
            const cartItem = cart.find(i => i.id === productId || (i.name === product.name && i.brand === product.brand && i.size === product.size));
            if (cartItem) {
                cartItem.quantity++;
            } else {
                cart.push({
                    id: productId,
                    name: product.name,
                    brand: product.brand,
                    size: product.size,
                    price: price,
                    quantity: 1
                });
            }
            updateCart();
            showToast(product.brand + " " + product.name + " added to cart", "success");
            closeProductModal();
        };
    }
    
    if (pmModal) pmModal.style.display = 'flex';
};

window.closeProductModal = function() {
    const pmModal = document.getElementById('product-modal');
    if (pmModal) pmModal.style.display = 'none';
};
// ===============================
// PWA INSTALL BANNER
// ===============================
let deferredPrompt;
const installBanner = document.getElementById("pwa-install-banner");
const installBtn = document.getElementById("pwa-install-btn");
const closeInstallBtn = document.getElementById("pwa-close-btn");

window.addEventListener("beforeinstallprompt", (e) => {
    // Prevent Chrome 67 and earlier from automatically showing the prompt
    e.preventDefault();
    // Stash the event so it can be triggered later.
    deferredPrompt = e;
    // Update UI notify the user they can add to home screen
    if (installBanner) {
        installBanner.style.display = "flex";
    }
});

if (installBtn) {
    installBtn.addEventListener("click", async () => {
        if (installBanner) installBanner.style.display = "none";
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            console.log("User response to the install prompt: " + outcome);
            deferredPrompt = null;
        }
    });
}

if (closeInstallBtn) {
    closeInstallBtn.addEventListener("click", () => {
        if (installBanner) installBanner.style.display = "none";
    });
}
// ===============================
// PINCODE CHECKER
// ===============================
const pincodeBtn = document.getElementById('pincode-check-btn');
const pincodeInput = document.getElementById('pincode-input');
const pincodeResult = document.getElementById('pincode-result');

if (pincodeBtn && pincodeInput && pincodeResult) {
    // Valid pincodes for Visakhapatnam delivery areas
    const validPincodes = ['530018', '530008', '530024', '530007', '530016', '530009', '530027'];

    pincodeBtn.addEventListener('click', () => {
        const enteredPin = pincodeInput.value.trim();
        
        pincodeResult.style.display = 'block';
        
        if (!/^\d{6}$/.test(enteredPin)) {
            pincodeResult.textContent = 'Please enter a valid 6-digit Pincode.';
            pincodeResult.style.color = '#e74c3c';
            pincodeResult.style.backgroundColor = '#fdeaea';
            return;
        }

        if (validPincodes.includes(enteredPin)) {
            pincodeResult.textContent = '🎉 Great news! We deliver to ' + enteredPin + '. Delivery within 2 hours.';
            pincodeResult.style.color = '#27ae60';
            pincodeResult.style.backgroundColor = '#eafaf1';
        } else {
            pincodeResult.textContent = 'Sorry, we do not currently deliver to ' + enteredPin + '. Please contact the proprietor for bulk orders.';
            pincodeResult.style.color = '#e67e22';
            pincodeResult.style.backgroundColor = '#fdf2e9';
        }
    });

    // Check on Enter key press
    if (pincodeInput && pincodeBtn) {
        pincodeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                pincodeBtn.click();
            }
        });
    }
}


// ===============================
// PRODUCT MODAL LOGIC FIX
// ===============================
const productModal = document.getElementById('product-modal');
const closePmBtn = document.getElementById('close-pm');

if (closePmBtn) {
    closePmBtn.addEventListener('click', () => {
        if (productModal) productModal.style.display = 'none';
    });
}

// Ensure clicking outside the modal content closes it
if (productModal) {
    productModal.addEventListener('click', (e) => {
        if (e.target === productModal) {
            productModal.style.display = 'none';
        }
    });
}

// Close when clicking outside product modal (openProductModal already sets display = 'flex')


// ===============================
// FAVORITES / WATCHLIST LOGIC
// ===============================
const favIcon = document.getElementById('fav-icon');
const favCount = document.getElementById('fav-count');
const favModal = document.getElementById('favorites-modal');
const closeFavModal = document.getElementById('close-favorites');
const favListContainer = document.getElementById('favorites-list-container');

let favorites = [];
try {
    favorites = JSON.parse(localStorage.getItem('svvlk-favorites')) || [];
    if (!Array.isArray(favorites)) favorites = [];
} catch (e) {
    console.error("Favorites parsing error, resetting favorites");
    localStorage.removeItem('svvlk-favorites');
    favorites = [];
}

function updateFavCount() {
    if (favCount) {
        favCount.textContent = favorites.length;
    }
}

function saveFavorites() {
    localStorage.setItem('svvlk-favorites', JSON.stringify(favorites));
    updateFavCount();
}

function renderFavorites() {
    if (!favListContainer) return;
    favListContainer.innerHTML = '';
    const t = (typeof TRANSLATIONS !== 'undefined' && typeof currentLang !== 'undefined' && TRANSLATIONS[currentLang])
        ? TRANSLATIONS[currentLang]
        : { noFavorites: 'No favorites saved yet. Click the heart icon on products to save them for later!', addToCart: 'Add to Cart' };
    
    if (favorites.length === 0) {
        favListContainer.innerHTML = '<p style="color: var(--text-muted); font-style: italic;">' + escapeHTML(t.noFavorites) + '</p>';
        return;
    }

    const fallbackImg = 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=400&q=80';

    favorites.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'fav-item-card';
        const safeBrand = escapeHTML(item.brand || '');
        const safeName = escapeHTML(item.name || '');
        const safeSize = escapeHTML(item.size || '');
        const safeImg = escapeHTML(item.img || fallbackImg);
        
        card.innerHTML = 
            '<div onclick="removeFavorite(' + index + ')" title="Remove" style="position: absolute; top: 6px; right: 8px; cursor: pointer; color: #e74c3c; font-size: 16px; font-weight: bold;">✖</div>' +
            '<img src="' + safeImg + '" onerror="this.src=\'' + fallbackImg + '\'" alt="' + safeName + '" style="width: 100%; height: 100px; object-fit: cover; border-radius: 8px; margin-bottom: 10px;">' +
            '<h4 style="font-size: 13px; margin: 0 0 5px 0; color: var(--text-dark);">' + safeBrand + ' ' + safeName + '</h4>' +
            '<p style="font-size: 12px; color: var(--text-muted); margin: 0 0 5px 0;">' + safeSize + '</p>' +
            '<p style="font-size: 14px; font-weight: bold; color: var(--accent-gold); margin: 0 0 10px 0;">₹' + Number(item.price || 0).toLocaleString('en-IN') + '</p>' +
            '<button onclick="addFavToCart(' + index + ')" class="fav-add-cart-btn">' + escapeHTML(t.addToCart) + '</button>';
        
        favListContainer.appendChild(card);
    });
}

window.removeFavorite = function(index) {
    const removed = favorites[index];
    favorites.splice(index, 1);
    saveFavorites();
    renderFavorites();
    // Update matching heart icons in product grid without resetting active filters
    if (removed) {
        document.querySelectorAll('.fav-btn').forEach(btn => {
            if (btn.dataset.name === removed.name && btn.dataset.brand === removed.brand && btn.dataset.size === removed.size) {
                btn.innerHTML = '🤍';
                btn.style.color = '#ccc';
            }
        });
    }
};

window.addFavToCart = function(index) {
    const item = favorites[index];
    if (!item) return;
    const price = Number(item.price);
    if (!price || price <= 0) {
        showToast("Price not added for this product yet.", "warning");
        return;
    }
    const productId = item.name + '-' + item.brand + '-' + item.size;
    const existingProduct = cart.find(i => i.id === productId);

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({ id: productId, name: item.name, brand: item.brand, size: item.size, price: price, quantity: 1 });
    }

    updateCart();
    showToast(item.brand + ' ' + item.name + ' added to cart!', 'success');
};

if (favIcon && favModal) {
    favIcon.addEventListener('click', () => {
        renderFavorites();
        favModal.style.display = 'flex';
    });
}

if (closeFavModal && favModal) {
    closeFavModal.addEventListener('click', () => {
        favModal.style.display = 'none';
    });
}

// Close when clicking outside
if (favModal) {
    favModal.addEventListener('click', (e) => {
        if (e.target === favModal) {
            favModal.style.display = 'none';
        }
    });
}

// Global click delegation for heart icons on product cards
document.addEventListener('click', (e) => {
    const favBtn = e.target.closest('.fav-btn');
    if (favBtn) {
        e.stopPropagation();
        const brand = favBtn.dataset.brand;
        const name = favBtn.dataset.name;
        const size = favBtn.dataset.size;
        const price = Number(favBtn.dataset.price);
        const img = favBtn.dataset.img;
        
        const existingIndex = favorites.findIndex(f => f.name === name && f.brand === brand && f.size === size);
        
        if (existingIndex > -1) {
            // Remove
            favorites.splice(existingIndex, 1);
            favBtn.innerHTML = '🤍';
            favBtn.style.color = '#ccc';
            showToast('Removed from favorites', 'success');
        } else {
            // Add
            favorites.push({ brand, name, size, price, img });
            favBtn.innerHTML = '❤️';
            favBtn.style.color = '#e74c3c';
            showToast('Added to favorites!', 'success');
        }
        
        saveFavorites();
        if (favModal && favModal.style.display === 'flex') {
            renderFavorites();
        }
    }
});

// Init
updateFavCount();



// ===============================
// DYNAMIC DELIVERY FEE LOGIC
// ===============================
const checkoutCity = document.getElementById('customer-city');
const deliveryFeeDisplay = document.getElementById('delivery-fee-display');
const deliveryFeeAmount = document.getElementById('delivery-fee-amount');
const checkoutFinalTotalDisplay = document.getElementById('checkout-final-total-display');
const checkoutFinalAmount = document.getElementById('checkout-final-amount');

const DELIVERY_FEES = {
    'Marripalem': 20,
    'Urvasi': 30,
    'ITI Junction': 30,
    'Kancharapalem': 40,
    'Kapparada': 35,
    'Thatichetlapalem': 40,
    'NAD': 50,
    'Gopalapatnam': 60
};

// Global checkout fee state
window.currentDeliveryFee = 0;
window.checkoutFinalTotal = 0;

// Also we need to initialize checkoutFinalTotal when proceeding to checkout
const proceedBtn = document.getElementById('proceed-checkout');
if (proceedBtn) {
    proceedBtn.addEventListener('click', () => {
        const baseTotalStr = document.getElementById('cart-total').textContent.replace(/,/g, '');
        window.checkoutFinalTotal = Number(baseTotalStr) || 0;
        
        // Trigger city change if already selected
        if (checkoutCity && checkoutCity.value) {
            checkoutCity.dispatchEvent(new Event('change'));
        }
    });
}

if (checkoutCity) {
    checkoutCity.addEventListener('change', function() {
        const city = this.value;
        const fee = DELIVERY_FEES[city] || 0;
        window.currentDeliveryFee = fee;
        
        const baseTotalStr = document.getElementById('cart-total').textContent.replace(/,/g, '');
        const baseTotal = Number(baseTotalStr) || 0;
        
        window.checkoutFinalTotal = baseTotal + fee;
        
        if (fee > 0) {
            if(deliveryFeeDisplay) deliveryFeeDisplay.style.display = 'flex';
            if(deliveryFeeAmount) deliveryFeeAmount.textContent = '₹' + fee;
        } else {
            if(deliveryFeeDisplay) deliveryFeeDisplay.style.display = 'none';
        }
        
        if(checkoutFinalTotalDisplay) checkoutFinalTotalDisplay.style.display = 'flex';
        if(checkoutFinalAmount) checkoutFinalAmount.textContent = '₹' + window.checkoutFinalTotal.toLocaleString('en-IN');
        
        // Update UPI button if they choose UPI
        const upiBtn = document.getElementById('upi-pay-btn');
        if (upiBtn) {
            upiBtn.href = 'upi://pay?pa=7569898179@ybl&pn=SVVLK%20Traders&cu=INR&am=' + window.checkoutFinalTotal.toFixed(2);
        }
    });
}


// ===============================
// ABANDONED CART NUDGE
// ===============================
setTimeout(() => {
    try {
        const storedCart = JSON.parse(localStorage.getItem('svvlk-cart')) || [];
        if (storedCart.length > 0) {
            const lastNudge = localStorage.getItem('svvlk-last-nudge');
            const now = Date.now();
            
            // If never nudged, or nudged more than 4 hours ago (14400000 ms)
            if (!lastNudge || (now - Number(lastNudge)) > 14400000) { 
                
                // Show custom elegant nudge
                const nudge = document.createElement('div');
                nudge.style = 'position: fixed; bottom: 100px; left: 20px; background: white; border-left: 4px solid var(--accent-gold); padding: 15px; border-radius: 8px; box-shadow: 0 5px 20px rgba(0,0,0,0.15); z-index: 9999; display: flex; align-items: center; gap: 15px; transform: translateX(-150%); transition: transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); max-width: 300px;';
                
                nudge.innerHTML = `
                    <div style="font-size: 24px;">🛒</div>
                    <div>
                        <h4 style="margin: 0 0 5px 0; color: var(--primary-forest); font-size: 15px;">You left items in your cart!</h4>
                        <p style="margin: 0; font-size: 13px; color: var(--text-muted);">Don't miss out on your fresh groceries.</p>
                        <a href="#cart" onclick="this.parentElement.parentElement.style.transform='translateX(-150%)';" style="display: inline-block; margin-top: 8px; font-size: 13px; font-weight: bold; color: var(--accent-gold); text-decoration: none;">View Cart &rarr;</a>
                    </div>
                    <div onclick="this.parentElement.style.transform='translateX(-150%)'" style="position: absolute; top: 5px; right: 8px; cursor: pointer; color: #aaa; font-size: 18px;">&times;</div>
                `;
                
                document.body.appendChild(nudge);
                
                // Slide in after 2.5 seconds of page load
                setTimeout(() => {
                    nudge.style.transform = 'translateX(0)';
                }, 2500);
                
                localStorage.setItem('svvlk-last-nudge', now.toString());
            }
        }
    } catch (e) {
        console.error('Cart nudge error', e);
    }
}, 1000);


// ===============================
// SMART DELIVERY SLOTS
// ===============================
function updateDeliverySlots() {
    const deliveryTimeSelect = document.getElementById('delivery-time');
    if (!deliveryTimeSelect) return;
    
    const currentHour = new Date().getHours();
    const options = deliveryTimeSelect.options;

    // Reset options
    for (let i = 1; i < options.length; i++) {
        options[i].disabled = false;
        options[i].text = options[i].text.replace(/ \(.*?\)/, ''); // Remove old warnings
    }

    // Fast Delivery (Within 2 Hours) - Disable if after 8 PM (20:00)
    if (currentHour >= 20) {
        options[1].disabled = true;
        options[1].text = 'Fast Delivery (Unavailable after 8 PM)';
    } else {
        options[1].text = 'Fast Delivery (Within 2 Hours)';
    }
    
    // Today (Evening) - Disable if after 6 PM (18:00)
    if (currentHour >= 18) {
        options[2].disabled = true;
        options[2].text = 'Today Evening (Too late to order)';
    } else {
        options[2].text = 'Today (Evening)';
    }
}

// Run on load and whenever checkout is opened
updateDeliverySlots();
if (document.getElementById('proceed-checkout')) {
    document.getElementById('proceed-checkout').addEventListener('click', updateDeliverySlots);
}


// ===============================
// B2B WHOLESALE LOGIC
// ===============================
window.updateB2BUI = function() {
    const isB2B = localStorage.getItem('svvlk-is-b2b') === 'true';
    
    let badge = document.getElementById('b2b-badge');
    if (isB2B) {
        if (!badge) {
            badge = document.createElement('div');
            badge.id = 'b2b-badge';
            badge.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M12 6h.01"></path><path d="M12 10h.01"></path><path d="M12 14h.01"></path><path d="M16 10h.01"></path><path d="M16 14h.01"></path><path d="M8 10h.01"></path><path d="M8 14h.01"></path></svg> B2B Mode';
            badge.className = 'b2b-badge-futuristic';
            
            // Insert into header
            const headerActions = document.querySelector('header > div:last-child');
            if (headerActions) {
                headerActions.insertBefore(badge, headerActions.firstChild);
            }
        }
    } else {
        if (badge) badge.remove();
    }
};

// Init on load
updateB2BUI();


// =========================================
// TERMINAL BOOT SEQUENCE
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const bootScreen = document.getElementById('boot-screen');
    const bootText = document.getElementById('boot-text');
    if (bootScreen && bootText) {
        // Only show boot screen once per session to not annoy the user
        if (sessionStorage.getItem('svvlk-booted')) {
            bootScreen.style.display = 'none';
            return;
        }
        
        const lines = [
            'INITIATING SECURE CONNECTION...',
            'BYPASSING MAINFRAME FIREWALL...',
            'LOADING INVENTORY DATABASES...',
            'DECRYPTING WHOLESALE PRICING...',
            'ACCESS GRANTED. WELCOME TO SVVLK.'
        ];
        
        let delay = 0;
        lines.forEach((line, index) => {
            setTimeout(() => {
                bootText.innerHTML += line + '<br>';
                playClickSound(); // Play typing sound
            }, delay);
            delay += 400 + Math.random() * 300;
        });
        
        setTimeout(() => {
            bootScreen.style.opacity = '0';
            playBootSuccessSound();
            setTimeout(() => {
                bootScreen.style.display = 'none';
                sessionStorage.setItem('svvlk-booted', 'true');
            }, 500);
        }, delay + 500);
    }
});

// =========================================
// SCI-FI UI SOUND EFFECTS (Web Audio API)
// =========================================
let audioCtx = null;
let userHasInteracted = false;

['pointerdown', 'keydown', 'touchstart', 'click'].forEach(evt => {
    window.addEventListener(evt, () => {
        userHasInteracted = true;
    }, { once: true, passive: true });
});

function getAudioContext() {
    if (!userHasInteracted) return null;
    try {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return null;
            audioCtx = new Ctx();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    } catch (e) {
        return null;
    }
}

window.playClickSound = function() {
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.05);
        gainNode.gain.setValueAtTime(0.02, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
    } catch (e) {}
};

window.playAddCartSound = function() {
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
    } catch (e) {}
};

window.playBootSuccessSound = function() {
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
    } catch (e) {}
};

// Attach click sound to all buttons
document.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
        if (e.target.classList.contains('add-to-cart')) {
            playAddCartSound();
        } else {
            playClickSound();
        }
    }
});


// =========================================
// FLOATING PARTICLES GENERATOR
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const particleContainer = document.getElementById('particle-container');
    if (!particleContainer) return;

    const numParticles = 40; // Number of particles on screen
    
    for (let i = 0; i < numParticles; i++) {
        createParticle();
    }

    function createParticle() {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        // Randomize size, position, and duration
        const size = Math.random() * 4 + 1; // 1px to 5px
        const posX = Math.random() * 100; // 0vw to 100vw
        const duration = Math.random() * 15 + 10; // 10s to 25s
        const delay = Math.random() * 15; // 0s to 15s delay

        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = posX + 'vw';
        particle.style.animationDuration = duration + 's';
        particle.style.animationDelay = '-' + delay + 's'; // Negative delay so they start already on screen

        particleContainer.appendChild(particle);
        
        // Re-generate particle when animation ends to keep it infinite without dom bloat
        particle.addEventListener('animationend', () => {
            particle.remove();
            createParticle();
        });
    }
});



// ===============================
// TELUGU & ENGLISH LANGUAGE SWITCHER
// ===============================
let currentLang = localStorage.getItem('svvlk-lang') || 'en';

const TRANSLATIONS = {
    en: {
        langBtn: "తెలుగు",
        admin: "Admin",
        myProfile: "My Profile",
        logout: "Logout",
        login: "Login",
        loginGateTitle: "Login to SVVLK",
        storeAddressTitle: "Store Address:",
        storeAddress: "SVVLK Traders, Visakhapatnam",
        viewGoogleMaps: "📍 View Store on Google Maps",
        enterStore: "Enter Store",
        dontHaveAccount: "Don't have an account?",
        requestPassword: "Request a Password",
        requestPasswordDesc: "Enter your email and click the button to message the proprietor on WhatsApp for an access password.",
        whatsappProprietor: "WhatsApp Proprietor",
        welcomeTitle: "WELCOME TO<br><span style='color: var(--accent-gold); display: inline-block; animation: pulse 2s infinite;'>SVVLK TRADERS</span>",
        welcomeSubtitle: "Premium staples and organic pulses straight to your kitchen in Visakhapatnam.",
        shopNow: "Shop Now",
        b2bWholesale: "B2B Wholesale",
        pureTitle: "100% Pure",
        pureDesc: "Authentic & unadulterated staples.",
        fastDeliveryTitle: "Fast Delivery",
        fastDeliveryDesc: "Local delivery within 2 hours.",
        wholesaleTitle: "Wholesale Prices",
        wholesaleDesc: "Premium quality at retail rates.",
        checkDeliveryTitle: "Check Delivery Availability 🚚",
        checkDeliveryDesc: "Enter your 6-digit Pincode to see if we deliver to your area.",
        checkBtn: "Check",
        pincodePlaceholder: "e.g. 530018",
        searchPlaceholder: "Search groceries...",
        searchBtn: "Search",
        ourGroceries: "Our Groceries",
        catAll: "All",
        catFlours: "Flours",
        catRetail: "Retail",
        catRice: "Rice",
        catOils: "Oils",
        catDals: "Dals",
        catSalt: "Salt",
        catTamarind: "Tamarind",
        addToCart: "Add to Cart",
        outOfStock: "Out of Stock",
        yourCart: "Your Cart",
        cartEmpty: "Your cart is empty.",
        proceedCheckout: "Proceed to Checkout",
        checkoutTitle: "Checkout",
        namePlaceholder: "Enter your name",
        phonePlaceholder: "Enter 10-digit mobile number",
        addressPlaceholder: "Enter delivery address",
        placeOrder: "Place Order",
        myPurchaseHistory: "My Purchase History",
        saveProfile: "Save Profile",
        viewMyOrders: "📦 View My Orders",
        myFavorites: "❤️ My Favorites",
        noFavorites: "No favorites saved yet.",
        circularsBtn: "Circulars",
        circularsModalHeading: "📋 Circulars & Suggestions",
        circularsBanner: "⚠️ IMPORTANT NOTICE: Inspection teams are imposing fines on traders who have not uploaded Rice, Pulses & Edible Oil stock in designated Govt portals. Tap here to view Circulars & Portal Links ⚠️",
        circularsAlertTitle: "⚠️ Inspection & Penalty Alert",
        circularsAlertDesc: "Officials are conducting inspections and imposing fines on merchants/traders who have not uploaded their Rice, Pulses, and Edible Oil stock details in the designated Government portals below. Please ensure stock is uploaded on time.",
        portalRiceTitle: "Rice Stock & Sales Portal (భారత బియ్యము విక్రయాలు పోర్టల్)",
        portalPulsesTitle: "Pulses / Dals Sales Portal (భారత పప్పులు విక్రయాల పోర్టల్)",
        portalOilTitle: "Edible Oil Sales Portal (భారత Edible Oil విక్రయాల పోర్టల్)",
        circularsTipsTitle: "💡 Suggestions to Avoid Fines:",
        circularsTipsHtml: "<li>Upload your closing stock regularly on all applicable portals above before any inspection.</li><li>Save a screenshot or acknowledgement receipt after submitting stock data for quick verification.</li><li>Ensure both wholesale and retail trade stock records match your physical inventory and invoices.</li>",
        voiceBtnTitle: "Voice Search (English)",
        toastSwitched: "Language switched to English"
    },
    te: {
        langBtn: "English",
        admin: "అడ్మిన్",
        myProfile: "నా ప్రొఫైల్",
        logout: "లాగ్ అవుట్",
        login: "లాగిన్",
        loginGateTitle: "SVVLK లాగిన్",
        storeAddressTitle: "షాపు చిరునామా:",
        storeAddress: "SVVLK ట్రేడర్స్, విశాఖపట్నం",
        viewGoogleMaps: "📍 గూగుల్ మ్యాప్స్‌లో షాపును చూడండి",
        enterStore: "షాపులోకి వెళ్లండి",
        dontHaveAccount: "ఖాతా లేదా?",
        requestPassword: "పాస్‌వర్డ్ అడగండి",
        requestPasswordDesc: "మీ ఈమెయిల్ నమోదు చేసి పాస్‌వర్డ్ కొరకు యజమానికి వాట్సాప్ సందేశం పంపండి.",
        whatsappProprietor: "యజమానికి వాట్సాప్ చేయండి",
        welcomeTitle: "స్వాగతం<br><span style='color: var(--accent-gold); display: inline-block; animation: pulse 2s infinite;'>SVVLK ట్రేడర్స్</span>",
        welcomeSubtitle: "విశాఖపట్నంలో మీ ఇంటికే నేరుగా స్వచ్ఛమైన సరుకులు మరియు నాణ్యమైన పప్పు దినుసులు.",
        shopNow: "ఇప్పుడే కొనండి",
        b2bWholesale: "హోల్‌సేల్ ఆర్డర్",
        pureTitle: "100% స్వచ్ఛమైనవి",
        pureDesc: "కల్తీ లేని స్వచ్ఛమైన నిత్యావసర సరుకులు.",
        fastDeliveryTitle: "వేగవంతమైన డెలివరీ",
        fastDeliveryDesc: "వైజాగ్‌లో 2 గంటల్లో త్వరిత డెలివరీ.",
        wholesaleTitle: "హోల్‌సేల్ ధరలు",
        wholesaleDesc: "తక్కువ ధరలో మేలైన నాణ్యత.",
        checkDeliveryTitle: "డెలివరీ ఉందో లేదో సరిచూసుకోండి 🚚",
        checkDeliveryDesc: "మీ ప్రాంతానికి డెలివరీ అందుబాటులో ఉందో లేదో తెలుసుకోవడానికి 6 అంకెల పిన్‌కోడ్ నమోదు చేయండి.",
        checkBtn: "చూడండి",
        pincodePlaceholder: "ఉదా: 530018",
        searchPlaceholder: "సరుకుల కోసం వెతకండి...",
        searchBtn: "వెతుకు",
        ourGroceries: "మా నిత్యావసర సరుకులు",
        catAll: "అన్నీ (All)",
        catFlours: "పిండి రకాలు (Flours)",
        catRetail: "రిటైల్ (Retail)",
        catRice: "బియ్యం (Rice)",
        catOils: "నూనెలు (Oils)",
        catDals: "పప్పులు (Dals)",
        catSalt: "ఉప్పు (Salt)",
        catTamarind: "చింతపండు (Tamarind)",
        addToCart: "కార్ట్‌కు చేర్చండి",
        outOfStock: "స్టాక్ లేదు",
        yourCart: "మీ షాపింగ్ కార్ట్",
        cartEmpty: "మీ కార్ట్ ఖాళీగా ఉంది.",
        proceedCheckout: "ఆర్డర్‌కు కొనసాగండి",
        checkoutTitle: "ఆర్డర్ వివరాలు",
        namePlaceholder: "మీ పూర్తి పేరు నమోదు చేయండి",
        phonePlaceholder: "10 అంకెల మొబైల్ నంబర్",
        addressPlaceholder: "పూర్తి డెలివరీ చిరునామా",
        placeOrder: "ఆర్డర్ కన్ఫర్మ్ చేయండి",
        myPurchaseHistory: "నా గత ఆర్డర్లు",
        saveProfile: "ప్రొఫైల్ సేవ్ చేయండి",
        viewMyOrders: "📦 నా ఆర్డర్లను చూడండి",
        myFavorites: "❤️ నా ఇష్టమైనవి",
        noFavorites: "ఇంకా ఏవీ జోడించలేదు.",
        circularsBtn: "సర్క్యులర్స్",
        circularsModalHeading: "📋 సర్క్యులర్స్ & సూచనలు (Circulars & Suggestions)",
        circularsBanner: "⚠️ ముఖ్య గమనిక: ప్రభుత్వ పోర్టల్స్‌లో బియ్యం, పప్పులు మరియు వంట నూనె స్టాక్ వివరాలు అప్‌లోడ్ చేయని వ్యాపారులకు తనిఖీ అధికారులు జరిమానాలు విధిస్తున్నారు. పోర్టల్స్ చూడటానికి ఇక్కడ క్లిక్ చేయండి ⚠️",
        circularsAlertTitle: "⚠️ తనిఖీ మరియు జరిమానా హెచ్చరిక",
        circularsAlertDesc: "ప్రభుత్వం నిర్దేశించిన పోర్టల్స్‌లో బియ్యం, పప్పులు మరియు వంట నూనె స్టాక్ వివరాలు అప్‌లోడ్ చేయని వ్యాపారులకు తనిఖీ అధికారులు జరిమానాలు విధిస్తున్నారు. కావున దయచేసి క్రింది పోర్టల్స్‌లో సమయానికి స్టాక్ వివరాలు అప్‌లోడ్ చేయండి.",
        portalRiceTitle: "భారత బియ్యము విక్రయాలు పోర్టల్ (Rice Portal)",
        portalPulsesTitle: "భారత పప్పులు విక్రయాల పోర్టల్ (Pulses Portal)",
        portalOilTitle: "భారత Edible Oil విక్రయాల పోర్టల్ (Edible Oil Portal)",
        circularsTipsTitle: "💡 జరిమానాలను నివారించేందుకు సూచనలు:",
        circularsTipsHtml: "<li>తనిఖీలు జరగకముందే సంబంధిత ప్రభుత్వ పోర్టల్స్‌లో మీ స్టాక్ వివరాలను క్రమం తప్పకుండా అప్‌లోడ్ చేయండి.</li><li>వివరాలు సబ్మిట్ చేసిన తర్వాత స్క్రీన్‌షాట్ లేదా రసీదును భద్రపరచుకోండి.</li><li>హోల్‌సేల్ మరియు రిటైల్ స్టాక్ రికార్డులు మీ అసలు సరుకు మరియు బిల్లులతో సరిపోలేలా చూసుకోండి.</li>",
        voiceBtnTitle: "వాయిస్ సెర్చ్ (తెలుగులో మాట్లాడండి)",
        toastSwitched: "భాష తెలుగులోకి మార్చబడింది (Telugu Enabled)"
    }
};

const TELUGU_PRODUCT_NAMES = {
    // Rice & Grains
    "sona masoori": "సోనా మసూరి బియ్యం",
    "bpt": "BPT బియ్యం",
    "basmati": "బాస్మతి బియ్యం",
    "raw rice": "పచ్చి బియ్యం",
    "boiled rice": "ఉప్పుడు బియ్యం",
    "brown rice": "బ్రౌన్ రైస్",
    "rice": "బియ్యం",
    // Dals & Pulses
    "toor dal": "కందిపప్పు",
    "kandi pappu": "కందిపప్పు",
    "kandi": "కందిపప్పు",
    "moong dal": "పెసరపప్పు",
    "pesara pappu": "పెసరపప్పు",
    "moong": "పెసరపప్పు",
    "urad dal": "మినపప్పు",
    "minapa pappu": "మినపప్పు",
    "urad": "మినపప్పు",
    "chana dal": "శనగపప్పు",
    "senaga pappu": "శనగపప్పు",
    "fried gram": "పుట్నాల పప్పు",
    "putnala pappu": "పుట్నాల పప్పు",
    "masoor dal": "ఎర్ర కందిపప్పు",
    "dal": "పప్పు",
    // Oils
    "sunflower oil": "సన్‌ఫ్లవర్ నూనె",
    "sunflower": "సన్‌ఫ్లవర్ నూనె",
    "freedom": "ఫ్రీడమ్ నూనె",
    "groundnut oil": "వేరుశెనగ నూనె",
    "deepam oil": "దీపం నూనె (పూజ)",
    "deepam": "దీపం నూనె",
    "pooja oil": "పూజ నూనె",
    "gingelly oil": "నువ్వుల నూనె",
    "sesame oil": "నువ్వుల నూనె",
    "mustard oil": "ఆవ నూనె",
    "oil": "వంట నూనె",
    // Flours & Rava
    "aashirvaad": "ఆశీర్వాద్ గోధుమ పిండి",
    "wheat flour": "గోధుమ పిండి",
    "atta": "గోధుమ పిండి",
    "maida": "మైదా పిండి",
    "bombay rava": "బొంబాయి రవ్వ / సూజి",
    "sooji": "సూజి రవ్వ",
    "idli rava": "ఇడ్లీ రవ్వ",
    "besan": "శనగపిండి",
    "gram flour": "శనగపిండి",
    "rice flour": "బియ్యం పిండి",
    "flour": "పిండి",
    // Spices & Staples
    "tamarind": "చింతపండు",
    "crystal salt": "కల్లు ఉప్పు",
    "salt": "ఉప్పు",
    "sugar": "పంచదార / చక్కెర",
    "jaggery": "బెల్లం",
    "bellam": "బెల్లం",
    "red chilli": "ఎండు మిర్చి / కారం",
    "mirchi": "మిర్చి / కారం",
    "turmeric": "పసుపు",
    "pasupu": "పసుపు",
    "mustard": "ఆవాలు",
    "cumin": "జీలకర్ర",
    "jeera": "జీలకర్ర",
    "fenugreek": "మెంతులు",
    "coriander": "ధనియాలు",
    "dhaniyalu": "ధనియాలు",
    "pepper": "మిరియాలు",
    "cloves": "లవంగాలు",
    "cardamom": "యాలకులు",
    "cinnamon": "దాల్చిన చెక్క",
    "peanuts": "వేరుశెనగ గుళ్లు / పల్లీలు",
    "groundnut": "వేరుశెనగ గుళ్లు",
    "cashew": "జీడిపప్పు",
    "kismis": "కిస్మిస్",
    "raisins": "కిస్మిస్",
    "ghee": "స్వచ్ఛమైన నెయ్యి",
    "garlic": "వెల్లుల్లి",
    "ginger": "అల్లం"
};

// Sorted keys by length descending so specific matches take precedence
const sortedTeluguKeys = Object.keys(TELUGU_PRODUCT_NAMES).sort((a, b) => b.length - a.length);

window.getTeluguProductName = function(name, brand, category) {
    const combined = ((name || '') + ' ' + (brand || '') + ' ' + (category || '')).toLowerCase();
    for (let i = 0; i < sortedTeluguKeys.length; i++) {
        const key = sortedTeluguKeys[i];
        if (combined.includes(key)) {
            return TELUGU_PRODUCT_NAMES[key];
        }
    }
    return '';
};

window.applyLanguage = function(lang) {
    currentLang = lang;
    localStorage.setItem('svvlk-lang', lang);
    document.documentElement.lang = lang;
    const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

    // 1. Language Toggle Buttons text
    const curLangText = document.getElementById('current-lang-text');
    if (curLangText) curLangText.textContent = t.langBtn;
    const gateLangText = document.getElementById('gate-lang-text');
    if (gateLangText) gateLangText.textContent = t.langBtn;

    // 2. Header
    const adminLink = document.getElementById('admin-link');
    if (adminLink) adminLink.textContent = t.admin;
    const profileBtn = document.getElementById('my-profile-btn');
    if (profileBtn) profileBtn.textContent = t.myProfile;
    const logBtn = document.getElementById('login-btn');
    if (logBtn) {
        logBtn.textContent = currentUser ? t.logout : t.login;
    }

    // 3. Login Gate
    const gateTitle = document.getElementById('gate-title');
    if (gateTitle) gateTitle.textContent = t.loginGateTitle;
    const gateSubmit = document.querySelector('#gate-auth-form button[type="submit"]');
    if (gateSubmit) gateSubmit.textContent = t.enterStore;
    const gateReqBtn = document.getElementById('gate-request-btn');
    if (gateReqBtn) gateReqBtn.textContent = t.requestPassword;
    const gateSendReq = document.getElementById('gate-send-request');
    if (gateSendReq) gateSendReq.textContent = t.whatsappProprietor;

    // 4. Hero Section
    const heroHeading = document.getElementById('hero-heading');
    if (heroHeading) heroHeading.innerHTML = t.welcomeTitle;
    const heroSubtitle = document.getElementById('hero-subtitle');
    if (heroSubtitle) heroSubtitle.textContent = t.welcomeSubtitle;
    const heroShop = document.getElementById('hero-shop-btn');
    if (heroShop) heroShop.textContent = t.shopNow;
    const heroB2B = document.getElementById('hero-b2b-btn');
    if (heroB2B) heroB2B.textContent = t.b2bWholesale;

    // 5. Trust Banner
    const pureT = document.getElementById('trust-pure-title');
    if (pureT) pureT.textContent = t.pureTitle;
    const pureD = document.getElementById('trust-pure-desc');
    if (pureD) pureD.textContent = t.pureDesc;
    const fastT = document.getElementById('trust-fast-title');
    if (fastT) fastT.textContent = t.fastDeliveryTitle;
    const fastD = document.getElementById('trust-fast-desc');
    if (fastD) fastD.textContent = t.fastDeliveryDesc;
    const wsT = document.getElementById('trust-wholesale-title');
    if (wsT) wsT.textContent = t.wholesaleTitle;
    const wsD = document.getElementById('trust-wholesale-desc');
    if (wsD) wsD.textContent = t.wholesaleDesc;

    // 6. Pincode
    const pinH = document.getElementById('pincode-heading');
    if (pinH) pinH.textContent = t.checkDeliveryTitle;
    const pinD = document.getElementById('pincode-desc');
    if (pinD) pinD.textContent = t.checkDeliveryDesc;
    const pinIn = document.getElementById('pincode-input');
    if (pinIn) pinIn.placeholder = t.pincodePlaceholder;
    const pinBtn = document.getElementById('pincode-check-btn');
    if (pinBtn) pinBtn.textContent = t.checkBtn;

    // 7. Search & Catalog
    const searchIn = document.getElementById('search-input');
    if (searchIn) searchIn.placeholder = t.searchPlaceholder;
    const searchBtnTxt = document.getElementById('search-btn-text');
    if (searchBtnTxt) searchBtnTxt.textContent = t.searchBtn;
    const voiceBtnEl = document.getElementById('voice-search-btn');
    if (voiceBtnEl && t.voiceBtnTitle) voiceBtnEl.title = t.voiceBtnTitle;
    const grocH = document.getElementById('groceries-heading');
    if (grocH) grocH.textContent = t.ourGroceries;

    // Categories
    const catMap = {
        'cat-all': t.catAll,
        'cat-flours': t.catFlours,
        'cat-retail': t.catRetail,
        'cat-rice': t.catRice,
        'cat-oils': t.catOils,
        'cat-dals': t.catDals,
        'cat-salt': t.catSalt,
        'cat-tamarind': t.catTamarind
    };
    Object.keys(catMap).forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            const labelSpan = btn.querySelector('.cat-label');
            if (labelSpan) labelSpan.textContent = catMap[id];
        }
    });

    // 8. Cart & Checkout
    const cartHText = document.getElementById('cart-heading-text');
    if (cartHText) cartHText.textContent = t.yourCart;
    const procCheck = document.getElementById('proceed-checkout');
    if (procCheck) procCheck.textContent = t.proceedCheckout;
    const checkHText = document.getElementById('checkout-heading-text');
    if (checkHText) checkHText.textContent = t.checkoutTitle;
    const custName = document.getElementById('customer-name');
    if (custName) custName.placeholder = t.namePlaceholder;
    const custPhone = document.getElementById('customer-phone');
    if (custPhone) custPhone.placeholder = t.phonePlaceholder;
    const custAddr = document.getElementById('customer-address');
    if (custAddr) custAddr.placeholder = t.addressPlaceholder;
    const placeOrdTxt = document.getElementById('place-order-text');
    if (placeOrdTxt) placeOrdTxt.textContent = t.placeOrder;

    // 9. Quick View Modal & Favorites Modal & Circulars
    const pmAddBtn = document.getElementById('pm-add-btn');
    if (pmAddBtn) pmAddBtn.textContent = t.addToCart;
    const favHeading = document.getElementById('favorites-heading');
    if (favHeading) favHeading.textContent = t.myFavorites;
    if (typeof renderFavorites === 'function' && favModal && favModal.style.display === 'flex') {
        renderFavorites();
    }

    const circBtnText = document.getElementById('circulars-btn-text');
    if (circBtnText && t.circularsBtn) circBtnText.textContent = t.circularsBtn;
    const footerCircLink = document.getElementById('footer-circulars-link');
    if (footerCircLink && t.circularsModalHeading) footerCircLink.textContent = t.circularsModalHeading;
    const bText = document.getElementById('store-banner-text');
    if (bText && t.circularsBanner) {
        bText.innerText = window.customAdminBannerText
            ? ("🚀 " + window.customAdminBannerText + " 🚀   |   " + t.circularsBanner)
            : t.circularsBanner;
    }
    const circModalH = document.getElementById('circulars-modal-heading');
    if (circModalH && t.circularsModalHeading) circModalH.textContent = t.circularsModalHeading;
    const circAlertT = document.getElementById('circulars-alert-title');
    if (circAlertT && t.circularsAlertTitle) circAlertT.textContent = t.circularsAlertTitle;
    const circAlertD = document.getElementById('circulars-alert-desc');
    if (circAlertD && t.circularsAlertDesc) circAlertD.textContent = t.circularsAlertDesc;
    const pRiceT = document.getElementById('portal-rice-title');
    if (pRiceT && t.portalRiceTitle) pRiceT.textContent = t.portalRiceTitle;
    const pPulsesT = document.getElementById('portal-pulses-title');
    if (pPulsesT && t.portalPulsesTitle) pPulsesT.textContent = t.portalPulsesTitle;
    const pOilT = document.getElementById('portal-oil-title');
    if (pOilT && t.portalOilTitle) pOilT.textContent = t.portalOilTitle;
    const circTipsT = document.getElementById('circulars-tips-title');
    if (circTipsT && t.circularsTipsTitle) circTipsT.textContent = t.circularsTipsTitle;
    const circTipsL = document.getElementById('circulars-tips-list');
    if (circTipsL && t.circularsTipsHtml) circTipsL.innerHTML = t.circularsTipsHtml;

    // 10. Update product cards in catalog dynamically
    const cards = document.querySelectorAll('.product-card');
    cards.forEach(card => {
        const pName = card.dataset.name || '';
        const pBrand = card.dataset.brand || '';
        const pCat = card.dataset.category || '';
        
        let teSpan = card.querySelector('.telugu-subname');
        if (lang === 'te') {
            const teName = getTeluguProductName(pName, pBrand, pCat);
            if (teName) {
                if (!teSpan) {
                    teSpan = document.createElement('span');
                    teSpan.className = 'telugu-subname';
                    const nameEl = card.querySelector('p');
                    if (nameEl && nameEl.parentNode) {
                        nameEl.parentNode.insertBefore(teSpan, nameEl.nextSibling);
                    }
                }
                teSpan.textContent = '(' + teName + ')';
                teSpan.style.display = 'block';
            } else if (teSpan) {
                teSpan.style.display = 'none';
            }
        } else {
            if (teSpan) teSpan.style.display = 'none';
        }

        // Update button text
        const cartBtn = card.querySelector('button.add-to-cart');
        if (cartBtn) {
            cartBtn.textContent = t.addToCart;
        }
        const oosBtn = card.querySelector('button[disabled]');
        if (oosBtn && oosBtn.textContent.includes('Stock')) {
            oosBtn.textContent = t.outOfStock;
        }
    });
};

function toggleLanguage() {
    const nextLang = (currentLang === 'en') ? 'te' : 'en';
    applyLanguage(nextLang);
    const msg = (nextLang === 'te') ? TRANSLATIONS.te.toastSwitched : TRANSLATIONS.en.toastSwitched;
    if (typeof showToast === 'function') {
        showToast(msg, 'success');
    }
}

// Bind click events
document.addEventListener('DOMContentLoaded', () => {
    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) langBtn.addEventListener('click', toggleLanguage);
    const gateLangBtn = document.getElementById('gate-lang-btn');
    if (gateLangBtn) gateLangBtn.addEventListener('click', toggleLanguage);
    applyLanguage(currentLang);
});

// Also run immediately in case DOM is already loaded
setTimeout(() => {
    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn && !langBtn.dataset.bound) {
        langBtn.dataset.bound = 'true';
        langBtn.addEventListener('click', toggleLanguage);
    }
    const gateLangBtn = document.getElementById('gate-lang-btn');
    if (gateLangBtn && !gateLangBtn.dataset.bound) {
        gateLangBtn.dataset.bound = 'true';
        gateLangBtn.addEventListener('click', toggleLanguage);
    }
    applyLanguage(currentLang);
}, 300);

// ===============================
// CIRCULARS & SUGGESTIONS MODAL
// ===============================
let circularAutoOpenedThisLoad = false;

window.maybeAutoShowCircular = function() {
    if (circularAutoOpenedThisLoad) return;
    if (localStorage.getItem('svvlk-circular-dismissed') === 'true') return;

    const storeContent = document.getElementById('store-content');
    const splashScreen = document.getElementById('splash-screen');
    const modal = document.getElementById('circulars-modal');

    const isStoreVisible = storeContent && storeContent.style.display === 'block';
    const isSplashHidden = !splashScreen || splashScreen.style.display === 'none';

    if (modal && isStoreVisible && isSplashHidden) {
        circularAutoOpenedThisLoad = true;
        setTimeout(() => {
            if (localStorage.getItem('svvlk-circular-dismissed') !== 'true') {
                modal.style.display = 'flex';
            }
        }, 350);
    }
};

window.openCircularsModal = function() {
    const modal = document.getElementById('circulars-modal');
    if (modal) modal.style.display = 'flex';
};

window.closeCircularsModal = function(closedViaCross) {
    const modal = document.getElementById('circulars-modal');
    if (modal) modal.style.display = 'none';
    if (closedViaCross === true) {
        localStorage.setItem('svvlk-circular-dismissed', 'true');
    }
};

window.copyPortalUrl = function(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => {
            if (typeof showToast === 'function') showToast('Portal link copied: ' + url, 'success');
        }).catch(() => {});
    } else {
        const tmp = document.createElement('input');
        tmp.value = url;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
        if (typeof showToast === 'function') showToast('Portal link copied: ' + url, 'success');
    }
};

document.addEventListener('click', (e) => {
    const modal = document.getElementById('circulars-modal');
    if (modal && e.target === modal && localStorage.getItem('svvlk-circular-dismissed') === 'true') {
        modal.style.display = 'none';
    }
    const invModal = document.getElementById('invoice-modal');
    if (invModal && e.target === invModal) {
        invModal.style.display = 'none';
    }
});

// ===============================
// WHATSAPP & PRINTABLE PDF BILL / INVOICE
// ===============================
window.openInvoiceModal = function(order) {
    if (!order) return;
    const modal = document.getElementById('invoice-modal');
    if (!modal) return;

    const items = Array.isArray(order.items) ? order.items : [];
    let itemsSubtotal = 0;
    const tbody = document.getElementById('inv-items-body');
    if (tbody) {
        tbody.innerHTML = '';
        items.forEach((item, idx) => {
            const qty = Number(item.quantity || 1);
            const rate = Number(item.price || 0);
            const lineTotal = qty * rate;
            itemsSubtotal += lineTotal;
            const tr = document.createElement('tr');
            tr.innerHTML =
                '<td>' + (idx + 1) + '</td>' +
                '<td><strong>' + escapeHTML(item.brand || '') + '</strong> ' + escapeHTML(item.name || '') + '</td>' +
                '<td>' + escapeHTML(item.size || '-') + '</td>' +
                '<td>' + qty + '</td>' +
                '<td>₹' + rate.toLocaleString('en-IN') + '</td>' +
                '<td><strong>₹' + lineTotal.toLocaleString('en-IN') + '</strong></td>';
            tbody.appendChild(tr);
        });
    }

    const grandTotal = Number(order.total_amount || itemsSubtotal);
    const deliveryFee = Math.max(0, grandTotal - itemsSubtotal);

    const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    const dateStr = order.created_at
        ? new Date(order.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
        : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    const paymentStr = order.payment_method
        ? order.payment_method + (order.utr_number ? ' (UTR: ' + order.utr_number + ')' : '')
        : 'N/A';

    const addressFull = (order.customer_address || '-') + (order.customer_city ? ', ' + order.customer_city : '');

    setTxt('inv-order-id', '#' + (order.order_id || ''));
    setTxt('inv-date', dateStr);
    setTxt('inv-payment', paymentStr);
    setTxt('inv-cust-name', order.customer_name || '-');
    setTxt('inv-cust-phone', order.customer_phone || '-');
    setTxt('inv-cust-address', addressFull);
    setTxt('inv-delivery-time', order.delivery_time || 'Standard');
    setTxt('inv-subtotal', '₹' + itemsSubtotal.toLocaleString('en-IN'));
    setTxt('inv-delivery-fee', '₹' + deliveryFee.toLocaleString('en-IN'));
    setTxt('inv-grand-total', '₹' + grandTotal.toLocaleString('en-IN'));

    const delRow = document.getElementById('inv-delivery-row');
    if (delRow) delRow.style.display = deliveryFee > 0 ? 'flex' : 'none';

    const waBtn = document.getElementById('inv-wa-btn');
    if (waBtn) {
        waBtn.onclick = () => sendOrderBillToWhatsApp(order);
    }

    modal.style.display = 'flex';
};

window.closeInvoiceModal = function() {
    const modal = document.getElementById('invoice-modal');
    if (modal) modal.style.display = 'none';
};

window.formatOrderBillText = function(order) {
    if (!order) return '';
    const items = Array.isArray(order.items) ? order.items : [];
    let itemsSubtotal = 0;
    const itemLines = items.map((item, idx) => {
        const qty = Number(item.quantity || 1);
        const rate = Number(item.price || 0);
        const lineTotal = qty * rate;
        itemsSubtotal += lineTotal;
        return `${idx + 1}. ${item.brand || ''} ${item.name || ''} (${item.size || '-'}) x ${qty} = ₹${lineTotal.toLocaleString('en-IN')}`;
    });

    const grandTotal = Number(order.total_amount || itemsSubtotal);
    const deliveryFee = Math.max(0, grandTotal - itemsSubtotal);
    const paymentStr = (order.payment_method || 'N/A') + (order.utr_number ? ` | UTR: ${order.utr_number}` : '');

    let msg = `*SVVLK TRADERS - INVOICE / BILL*\n`;
    msg += `--------------------------------\n`;
    msg += `Order ID: #${order.order_id || ''}\n`;
    msg += `Customer: ${order.customer_name || '-'} (${order.customer_phone || '-'})\n`;
    msg += `Address: ${order.customer_address || '-'}${order.customer_city ? ', ' + order.customer_city : ''}\n`;
    msg += `Delivery Slot: ${order.delivery_time || 'Standard'}\n`;
    msg += `Payment: ${paymentStr}\n`;
    msg += `--------------------------------\n`;
    msg += `*Items:*\n` + (itemLines.length ? itemLines.join('\n') : 'Details unavailable') + `\n`;
    msg += `--------------------------------\n`;
    msg += `Subtotal: ₹${itemsSubtotal.toLocaleString('en-IN')}\n`;
    if (deliveryFee > 0) {
        msg += `Delivery Fee: ₹${deliveryFee.toLocaleString('en-IN')}\n`;
    }
    msg += `*Grand Total: ₹${grandTotal.toLocaleString('en-IN')}*\n`;
    msg += `Thank you for shopping with SVVLK Traders!`;
    return msg;
};

window.sendOrderBillToWhatsApp = function(order) {
    if (!order) return;
    const billText = formatOrderBillText(order);
    const waUrl = 'https://wa.me/919441825349?text=' + encodeURIComponent(billText);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
};
