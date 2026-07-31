/**
 * ECOPACK FLOATING TOAST NOTIFICATION GENERATOR ENGINE
 * @param {string} messageText - The clear text to display inside the popup
 * @param {string} alertType - Type setup for theme changes ('success' or 'standard')
 */
const showEcoToastMessage = (messageText, alertType = 'success') => {
    const toastContainer = document.getElementById('ecopackToastBox');
    if (!toastContainer) return;

    // Build the visual markup card box element
    const toastCard = document.createElement('div');
    toastCard.className = `ecopack-toast-card toast-${alertType}`;

    const dot = document.createElement('span');
    dot.className = 'toast-icon-dot';

    const text = document.createElement('span');
    text.className = 'toast-message-text';
    // textContent (not innerHTML) so any dynamic/user-supplied text can never
    // be interpreted as markup.
    text.textContent = messageText;

    toastCard.appendChild(dot);
    toastCard.appendChild(text);

    // Append to container frame stack
    toastContainer.appendChild(toastCard);

    // Fire entry micro-transition animation loop
    setTimeout(() => {
        toastCard.classList.add('toast-visible');
    }, 10);

    // Fade out and auto remove completely after 3.5 seconds
    setTimeout(() => {
        toastCard.classList.remove('toast-visible');
        toastCard.style.opacity = '0';
        toastCard.style.transform = 'translateY(-10px) scale(0.95)';
        
        // Purge out of the inner DOM structure cleanly once finished transitioning
        setTimeout(() => {
            toastCard.remove();
        }, 400);
    }, 3500);
};

/**
 * ECOPACK HIGH-PERFORMANCE SPA ROUTER DEPLOYMENT ENGINE
 */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const AppState = {
        currentPage: 'home',
        scrollPositions: {}, 
        isTransitioning: false,
        transitionDuration: 750
    };

    const dom = {
        allLinks: document.querySelectorAll('.nav-menu .nav-link, .spa-cta-link, .product-cta, .hero-cta-wrapper button, .wholesale-action-btn'),
        sidebar: document.getElementById('sidebarNav'),
        menuToggle: document.querySelector('.menu-toggle')
    };

    const BASE_TITLE = document.title;
    const PAGE_TITLES = {
        home: BASE_TITLE,
        about: `About Us | ${BASE_TITLE}`,
        products: `Products | ${BASE_TITLE}`,
        blog: `Blog | ${BASE_TITLE}`,
        quote: `Get a Quote | ${BASE_TITLE}`,
        cart: `Shopping Bag | ${BASE_TITLE}`
    };

    /**
     * Core Router Logic Function
     */
    function showPage(pageName, updateHistory = true, scrollSectionId = null) {
        if (AppState.isTransitioning) return;
        
        // Handle in-page cross routing to Home Page sub-sections
        if (pageName === 'home-contact') {
            scrollSectionId = 'contact';
            pageName = 'home';
        }

        const currentTargetPage = document.getElementById(`page-${pageName}`);
        const currentActivePage = document.getElementById(`page-${AppState.currentPage}`);
        
        if (!currentTargetPage) return;

        // If we are already on Home and clicking contact, jump straight to scroll action
        if (AppState.currentPage === pageName && pageName === 'home' && scrollSectionId) {
            scrollToInnerSection(currentTargetPage, scrollSectionId);
            return;
        }

        AppState.isTransitioning = true;

        if (currentActivePage) {
            AppState.scrollPositions[AppState.currentPage] = currentActivePage.scrollTop;
            currentActivePage.classList.remove('page-active');
            currentActivePage.classList.add('page-exit');
        }

        currentTargetPage.classList.add('page-active');
        updateActiveMenu(scrollSectionId ? 'home-contact' : pageName);
        document.title = PAGE_TITLES[pageName] || BASE_TITLE;

        setTimeout(() => {
            if (currentActivePage) {
                currentActivePage.classList.remove('page-exit');
            }
            
            // If heading to an inner section layout boundary, compute position
            if (scrollSectionId) {
                scrollToInnerSection(currentTargetPage, scrollSectionId);
            } else {
                currentTargetPage.scrollTop = AppState.scrollPositions[pageName] || 0;
            }
            
            AppState.currentPage = pageName;
            AppState.isTransitioning = false;
        }, AppState.transitionDuration);

        if (updateHistory) {
            const urlPath = pageName === 'home' ? window.location.pathname : `?p=${pageName}`;
            history.pushState({ page: pageName, section: scrollSectionId }, '', urlPath);
        }
    }

    /**
     * Helper to scroll inner sub-elements smoothly inside active viewport containers
     */
    function scrollToInnerSection(parentPage, sectionId) {
        const subSection = parentPage.querySelector(`#${sectionId}`);
        if (subSection) {
            // Smoothly calculate layout offset points over scroll height barriers
            parentPage.scrollTo({
                top: subSection.offsetTop - 40,
                behavior: 'smooth'
            });
        }
    }

    /**
     * Adjust Sidebar Active State Highlights
     */
    function updateActiveMenu(pageName) {
        dom.allLinks.forEach(link => {
            if (!link.hasAttribute('href')) return;
            
            const targetHash = link.getAttribute('href').replace('#', '');
            if (targetHash === pageName) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            } else {
                link.classList.remove('active');
                link.removeAttribute('aria-current');
            }
        });
    }

    /**
     * Intercept and Route Link Click Formats
     */
    function initSpaInterceptors() {
        dom.allLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (!href || !href.startsWith('#')) return;
                
                e.preventDefault();
                const targetPage = href.replace('#', '');
                showPage(targetPage);

                if (window.innerWidth <= 992 && dom.sidebar && dom.sidebar.classList.contains('open')) {
                    toggleMobileSidebar();
                }
            });
        });

        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.page) {
                showPage(e.state.page, false, e.state.section);
            } else {
                showPage('home', false);
            }
        });
    }

    function toggleMobileSidebar() {
        if (!dom.menuToggle || !dom.sidebar) return;
        const isOpen = dom.menuToggle.classList.contains('open');
        dom.menuToggle.setAttribute('aria-expanded', !isOpen);
        dom.menuToggle.classList.toggle('open');
        dom.sidebar.classList.toggle('open');
    }

    if (dom.menuToggle) {
        dom.menuToggle.addEventListener('click', toggleMobileSidebar);
    }

    initSpaInterceptors();

    // Resolve an initial deep link (e.g. a shared/bookmarked "?p=products"
    // URL, or one of the sitemap.xml entries) to the right page on first
    // load. Previously the router only ever wrote ?p= to the URL on
    // navigation but never read it back, so every fresh page load silently
    // ignored it and always showed Home regardless of the URL.
    const initialParams = new URLSearchParams(window.location.search);
    const initialPage = initialParams.get('p');
    if (initialPage && document.getElementById(`page-${initialPage}`)) {
        showPage(initialPage, false);
    } else {
        document.title = PAGE_TITLES.home;
    }
});


/**
     * DYNAMIC QUOTE PRICING CALCULATION ENGINE
     */
    const initQuoteEstimatorEngine = () => {
        const quoteForm = document.querySelector('.configuration-wizard-form');
        if (!quoteForm) return;

        const inputs = {
            substrates: document.querySelectorAll('input[name="substrate_type"]'),
            dimensions: document.getElementById('quote-dimensions'),
            ink: document.getElementById('quote-ink'),
            volume: document.getElementById('quote-volume-range')
        };

        const viewOutputs = {
            volumeDisplay: document.getElementById('volumeValueDisplay'),
            basePrice: document.getElementById('ledgerBasePrice'),
            inkSurcharge: document.getElementById('ledgerInkSurcharge'),
            discount: document.getElementById('ledgerVolumeDiscount'),
            contractEstimate: document.getElementById('ledgerContractEstimate'),
            submitBtn: document.getElementById('submitQuoteRequestBtn')
        };

        const calculateCurrentEstimates = () => {
            // 1. Resolve selected substrate baseline pricing variables
            let selectedSubstrate = 'bags';
            inputs.substrates.forEach(radio => { if (radio.checked) selectedSubstrate = radio.value; });

            let baseUnitPrice = 0.24;
            if (selectedSubstrate === 'food') baseUnitPrice = 0.35;
            if (selectedSubstrate === 'drink') baseUnitPrice = 0.12;

            // 2. Compute dimensional layout scales multiplier parameters
            const dimValue = inputs.dimensions.value;
            if (dimValue === 'standard') baseUnitPrice *= 0.85;
            if (dimValue === 'enterprise') baseUnitPrice *= 1.45;

            // 3. Ink surcharge lookups
            let inkCost = 0.00;
            if (inputs.ink.value === 'soy-1') inkCost = 0.02;
            if (inputs.ink.value === 'soy-full') inkCost = 0.06;

            // 4. Calculate dynamic wholesale sliding scaling curves discount percentages
            const currentVolume = parseInt(inputs.volume.value, 10);
            viewOutputs.volumeDisplay.textContent = currentVolume.toLocaleString();

            let discountPercentage = 0;
            if (currentVolume >= 2500) discountPercentage = 0.05;
            if (currentVolume >= 5000) discountPercentage = 0.10;
            if (currentVolume >= 10000) discountPercentage = 0.15;
            if (currentVolume >= 25000) discountPercentage = 0.25;

            // 5. Compute gross totals and update UI ledger fields
            const singleUnitCostCombined = baseUnitPrice + inkCost;
            const absoluteGrossTotalVal = (singleUnitCostCombined * currentVolume) * (1 - discountPercentage);

            viewOutputs.basePrice.textContent = `$${baseUnitPrice.toFixed(2)} / unit`;
            viewOutputs.inkSurcharge.textContent = inkCost > 0 ? `+$${inkCost.toFixed(2)} / unit` : 'Included Base';
            viewOutputs.discount.textContent = discountPercentage > 0 ? `-${(discountPercentage * 100)}% Volume Break` : 'Standard Rate Base';
            viewOutputs.contractEstimate.textContent = `$${absoluteGrossTotalVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        };

        // Bind high-performance change/input tracking events across configurations matrix
        inputs.volume.addEventListener('input', calculateCurrentEstimates);
        inputs.dimensions.addEventListener('change', calculateCurrentEstimates);
        inputs.ink.addEventListener('change', calculateCurrentEstimates);
        inputs.substrates.forEach(radio => radio.addEventListener('change', calculateCurrentEstimates));

        // Submit action simulation mock
        viewOutputs.submitBtn.addEventListener('click', () => {
            showEcoToastMessage('Your custom packaging configuration has been locked into production routing schedules. Our corporate advisory team will dispatch the firm contract via email.');
        });

        // Initialize first run processing computation
        calculateCurrentEstimates();
    };

    // Execute Estimator Logic Routine
    initQuoteEstimatorEngine();

    /**
 * ECOPACK ALL-IN-ONE INTEGRATED SHOPPING CART, QUICK VIEW & CHECKOUT SYSTEM
 *
 * (Previously this project shipped two separate, independently-running cart
 * engines that both listened for the same "Add to Cart" clicks and both
 * bound handlers to the same checkout button, causing duplicated cart state
 * and duplicated toasts. They have been consolidated into this single
 * implementation, which also folds in the Quick View popup and Checkout
 * popup logic that used to live only inside the removed engine.)
 */
const initProductInventorySystem = () => {
    'use strict';

    // Local mirror of the server-side cart for the logged-in user (fetched
    // via CartAPI). Logged-out visitors never populate this - they're gated
    // to a login prompt instead, per the cart-requires-login requirement.
    let cartStorageArray = [];
    let isLoggedIn = false;

    const DOM = {
        // Filter Elements
        filterBar: document.querySelector('.catalog-filter-bar'),
        productCards: document.querySelectorAll('.dense-product-card'),
        // Cart Interface Elements
        cartFeedContainer: document.querySelector('.cart-items-feed-pane'),
        subtotalDisplay: document.querySelector('.cart-summary-invoice-pane .ledger-row:nth-child(1) .ledger-value'),
        totalDisplay: document.querySelector('.cart-summary-invoice-pane .ledger-value-total'),
        checkoutBtn: document.querySelector('.cart-summary-invoice-pane .cart-checkout-gate-btn')
    };

    // Quick View Popup Elements
    const modalDOM = {
        backdrop: document.getElementById('productQuickViewModal'),
        closeBtn: document.getElementById('closeQuickViewBtn'),
        sliderImg: document.getElementById('quickSliderImg'),
        prevBtn: document.getElementById('prevSlideBtn'),
        nextBtn: document.getElementById('nextSlideBtn'),
        dots: document.querySelectorAll('.slide-dot'),
        catField: document.getElementById('quickItemCat'),
        nameField: document.getElementById('quickItemName'),
        descField: document.getElementById('quickItemDesc'),
        priceField: document.getElementById('quickItemPrice'),
        qtyField: document.getElementById('quickItemQty'),
        whatsappBtn: document.getElementById('quickWhatsappBtn')
    };

    // Checkout Popup Elements
    const checkoutDOM = {
        backdrop: document.getElementById('checkoutFormModal'),
        closeBtn: document.getElementById('closeCheckoutBtn'),
        form: document.getElementById('secureCheckoutForm'),
        modalSubtotal: document.getElementById('modalBillSubtotal'),
        modalTotal: document.getElementById('modalBillTotal')
    };

    /**
     * ==========================================================================
     * 1. LIVE PRODUCT FILTERING LOGIC (FIXED FOR EASY ENGLISH TEXT)
     * ==========================================================================
     */
    if (DOM.filterBar && DOM.productCards.length > 0) {
        const filterBadges = DOM.filterBar.querySelectorAll('.filter-badge');

        DOM.filterBar.addEventListener('click', (event) => {
            const clickedBadge = event.target.closest('.filter-badge');
            if (!clickedBadge) return;

            // Update active state visual indicators on filter tabs
            filterBadges.forEach(badge => {
                badge.classList.remove('active');
                badge.setAttribute('aria-selected', 'false');
            });
            clickedBadge.classList.add('active');
            clickedBadge.setAttribute('aria-selected', 'true');

            const filterText = clickedBadge.textContent.toLowerCase();

            DOM.productCards.forEach(card => {
            // Safety check: Find the label first
            const catElement = card.querySelector('.dense-cat-label');
            
            // If this card is missing the category label element, skip it safely
            if (!catElement) return; 

            const cardCategory = catElement.textContent.toLowerCase();

            // Accurate matching parameters to map simplified text targets safely
            const matchAll = filterText.includes('all');
            const matchBags = filterText.includes('bags') && cardCategory.includes('bags');
            const matchFood = filterText.includes('food') && cardCategory.includes('food');
            const matchCups = filterText.includes('cups') && cardCategory.includes('drink');
            const matchUtensils = filterText.includes('utensils') && cardCategory.includes('utensils');

            if (matchAll || matchBags || matchFood || matchCups || matchUtensils) {
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                }, 10);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.95)';
                setTimeout(() => { card.style.display = 'none'; }, 200);
            }
        });
        });
    }

    /**
     * ==========================================================================
     * 2. SHOPPING CART ENGINE (CALCULATIONS & LIVE DOM INJECTION)
     * ==========================================================================
     */

    // Maps a backend cart item (CartAPI shape) onto the same local item shape
    // the existing render/checkout code already expects, so the rendering
    // logic below stays untouched - only where the data comes from changes.
    const mapCartItem = (apiItem) => ({
        id: apiItem.productId,
        name: apiItem.name,
        cat: apiItem.category,
        desc: apiItem.description,
        img: apiItem.image,
        price: apiItem.price,
        step: apiItem.step || 1,
        qty: apiItem.quantity,
        selected: true
    });

    // Shown in the cart page instead of any products when the visitor isn't
    // logged in - the Cart page must never display products to guests.
    const renderCartLoginGate = () => {

        if (!DOM.cartFeedContainer) return;

        DOM.cartFeedContainer.innerHTML = `
            <div style="text-align: center; padding: 4rem 2rem; color: #64748b; background: white; border-radius: 20px; border: 1px dashed #e2e8f0; width:100%;">
                <p style="font-size: 1.15rem; font-weight: 600; margin-bottom: 1.25rem; color:#0f172a;">Please login or create an account to view your cart.</p>
                <button type="button" class="cart-checkout-gate-btn ripple-btn" id="cartLoginGateBtn" style="max-width: 260px; margin: 0 auto;">
                    <span>Login / Signup</span>
                </button>
            </div>
        `;

        const gateBtn = document.getElementById('cartLoginGateBtn');
        if (gateBtn) {
            gateBtn.addEventListener('click', () => {
                if (window.AuthUI) AuthUI.open();
            });
        }

        if (DOM.subtotalDisplay) DOM.subtotalDisplay.textContent = '$0.00';
        if (DOM.totalDisplay) DOM.totalDisplay.textContent = '$0.00';

        if (DOM.checkoutBtn) {
            DOM.checkoutBtn.disabled = true;
            DOM.checkoutBtn.style.opacity = '0.5';
            DOM.checkoutBtn.style.pointerEvents = 'none';
        }

    };

    const updateCalculatedTotals = () => {
        if (!DOM.subtotalDisplay || !DOM.totalDisplay) return;

        let totalGrossPrice = 0;
        let selectedItemsCount = 0;

        cartStorageArray.forEach(item => {
            if (item.selected) {
                totalGrossPrice += item.price * item.qty;
                selectedItemsCount++;
            }
        });

        const formattedPrice = `$${totalGrossPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        DOM.subtotalDisplay.textContent = formattedPrice;
        DOM.totalDisplay.textContent = formattedPrice;

        // Manage overall empty notifications layers or disabled controls
        if (cartStorageArray.length === 0 && DOM.cartFeedContainer) {
            DOM.cartFeedContainer.innerHTML = `
                <div style="text-align: center; padding: 4rem 2rem; color: #64748b; background: white; border-radius: 20px; border: 1px dashed #e2e8f0; width: 100%;">
                    <p style="font-size: 1.15rem; font-weight: 600; margin-bottom: 0.5rem;">Your shopping bag is empty</p>
                    <p style="font-size: 0.9rem;">Go back to our product section to choose items.</p>
                </div>
            `;
        }

        if (DOM.checkoutBtn) {
            if (selectedItemsCount === 0 || cartStorageArray.length === 0) {
                DOM.checkoutBtn.disabled = true;
                DOM.checkoutBtn.style.opacity = '0.5';
                DOM.checkoutBtn.style.pointerEvents = 'none';
                DOM.checkoutBtn.querySelector('span').textContent = "Select Items to Checkout";
            } else {
                DOM.checkoutBtn.disabled = false;
                DOM.checkoutBtn.style.opacity = '1';
                DOM.checkoutBtn.style.pointerEvents = 'auto';
                DOM.checkoutBtn.querySelector('span').textContent = "Proceed to Secure Checkout";
            }
        }
    };

    // Open Checkout Modal Layer Action Listener
    if (DOM.checkoutBtn) {
        DOM.checkoutBtn.addEventListener('click', () => {
            const selectedItems = cartStorageArray.filter(item => item.selected);
            if (selectedItems.length === 0) return;

            let absoluteGrossSum = 0;
            let dynamicItemsListHTML = '';

            // Generate clean micro cards inside the bill summary for selected items
            selectedItems.forEach(item => {
                const rowPrice = item.price * item.qty;
                absoluteGrossSum += rowPrice;
                
                dynamicItemsListHTML += `
                    <div class="checkout-mini-product-row" style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; background: #ffffff; padding: 0.5rem; border-radius: 10px; border: 1px solid #f1f5f9;">
                        <img src="${item.img}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 6px; flex-shrink: 0;">
                        <div style="flex-grow: 1; min-width: 0;">
                            <h4 style="font-size: 0.9rem; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 0;">${item.name}</h4>
                            <p style="font-size: 0.75rem; color: #64748b; margin: 2px 0 0 0;">Qty: ${item.qty.toLocaleString()} pcs</p>
                        </div>
                        <span style="font-size: 0.95rem; font-weight: 800; color: #0f172a; flex-shrink: 0;">$${rowPrice.toFixed(2)}</span>
                    </div>
                `;
            });

            // Inject the dynamic summary content inside your form window
            const itemsSummaryBox = document.getElementById('checkoutSelectedItemsContainer');
            if (itemsSummaryBox) {
                itemsSummaryBox.innerHTML = dynamicItemsListHTML;
            }

            const currentPriceText = `$${absoluteGrossSum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            checkoutDOM.modalSubtotal.textContent = currentPriceText;
            checkoutDOM.modalTotal.textContent = currentPriceText;

            checkoutDOM.backdrop.classList.add('modal-active');
            checkoutDOM.backdrop.setAttribute('aria-hidden', 'false');
        });
    }

    const renderCartItems = () => {
        if (!DOM.cartFeedContainer) return;

        if (!isLoggedIn) {
            renderCartLoginGate();
            return;
        }

        DOM.cartFeedContainer.innerHTML = '';

        cartStorageArray.forEach((item, index) => {
            const lineItemTotal = item.price * item.qty;

            // Enforce default checked state if not explicitly set yet
            if (item.selected === undefined) item.selected = true;

            const cartCard = document.createElement('article');
            cartCard.className = `cart-line-item-card ${item.selected ? 'item-is-selected' : ''}`;
            cartCard.innerHTML = `
                <!-- Circular Checkbox Selector at the front -->
                <div class="cart-item-selector-wrapper">
                    <label class="circular-checkbox-container">
                        <input type="checkbox" class="cart-item-checkbox" data-idx="${index}" ${item.selected ? 'checked' : ''}>
                        <span class="checkbox-circle-checkmark"></span>
                    </label>
                </div>

                <div class="item-thumbnail-frame">
                    <img src="${item.img}" alt="${item.name}" class="item-thumb-img">
                </div>
                <div class="item-core-details">
                    <span class="item-badge-cat">${item.cat}</span>
                    <h3 class="item-nomenclature">${item.name}</h3>
                    <p class="item-spec-summary">${item.desc}</p>
                    <span class="item-unit-base-price">$${item.price.toFixed(2)} <span class="unit-tag">/pc</span></span>
                </div>
                <div class="item-quantity-management">
                    <div class="qty-stepper-control">
                        <button type="button" class="qty-btn-minus" data-idx="${index}">-</button>
                        <span class="qty-value-display">${item.qty.toLocaleString()}</span>
                        <button type="button" class="qty-btn-plus" data-idx="${index}">+</button>
                    </div>
                    <span class="item-extended-subtotal">$${lineItemTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <button type="button" class="item-purge-trigger" aria-label="Remove item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
            `;

            // Handle Checkbox Selection States Switch
            cartCard.querySelector('.cart-item-checkbox').addEventListener('change', (e) => {
                cartStorageArray[index].selected = e.target.checked;
                renderCartItems(); // Re-render to update calculations instantly
            });

            // Stepper Plus
            cartCard.querySelector('.qty-btn-plus').addEventListener('click', async (e) => {
                e.stopPropagation();

                const newQty = cartStorageArray[index].qty + item.step;

                try {
                    const response = await CartAPI.updateItemQuantity(item.id, newQty);
                    cartStorageArray = response.cart.items.map(mapCartItem);
                    renderCartItems();
                } catch (error) {
                    showEcoToastMessage(error.message || 'Unable to update quantity.', 'error');
                }
            });

            // Stepper Minus
            cartCard.querySelector('.qty-btn-minus').addEventListener('click', async (e) => {
                e.stopPropagation();

                if (cartStorageArray[index].qty <= item.step) return;

                const newQty = cartStorageArray[index].qty - item.step;

                try {
                    const response = await CartAPI.updateItemQuantity(item.id, newQty);
                    cartStorageArray = response.cart.items.map(mapCartItem);
                    renderCartItems();
                } catch (error) {
                    showEcoToastMessage(error.message || 'Unable to update quantity.', 'error');
                }
            });

            // Delete Card Trigger
            cartCard.querySelector('.item-purge-trigger').addEventListener('click', async (e) => {
                e.stopPropagation();
                cartCard.style.opacity = '0';
                cartCard.style.transform = 'scale(0.9) translateX(-20px)';
                cartCard.style.transition = 'all 0.3s ease';

                try {
                    const response = await CartAPI.removeItem(item.id);
                    setTimeout(() => {
                        cartStorageArray = response.cart.items.map(mapCartItem);
                        renderCartItems();
                    }, 300);
                } catch (error) {
                    showEcoToastMessage(error.message || 'Unable to remove item.', 'error');
                    cartCard.style.opacity = '1';
                    cartCard.style.transform = 'none';
                }
            });

            DOM.cartFeedContainer.appendChild(cartCard);
        });

        updateCalculatedTotals();
    };

    /**
     * Intercept clicks on product "Add to Cart" buttons.
     * Guests are sent to the existing login/signup modal instead of adding
     * anything - the cart is a logged-in-only feature.
     */
    document.addEventListener('click', async (event) => {
        const addBtn = event.target.closest('.add-to-cart-trigger');
        if (!addBtn) return;

        if (!isLoggedIn) {
            showEcoToastMessage('Please login or create an account to add items to your cart.', 'error');
            if (window.AuthUI) AuthUI.open();
            return;
        }

        const productId = addBtn.getAttribute('data-id');
        const productName = addBtn.getAttribute('data-name');
        const step = parseInt(addBtn.getAttribute('data-step'), 10);
        const startQty = parseInt(addBtn.getAttribute('data-start'), 10);

        const alreadyInCart = cartStorageArray.find(item => item.id === productId);
        const quantityToAdd = alreadyInCart ? step : startQty;

        try {

            const response = await CartAPI.addItem(productId, quantityToAdd);
            cartStorageArray = response.cart.items.map(mapCartItem);

            showEcoToastMessage(
                alreadyInCart
                    ? `Added more items of ${productName} to your cart!`
                    : `${productName} has been successfully added to your cart!`
            );

            renderCartItems();

        } catch (error) {

            showEcoToastMessage(error.message || 'Unable to add item to cart.', 'error');

        }
    });

    /**
     * ==========================================================================
     * 3. QUICK VIEW POPUP OVERLAY ENGINE & SLIDER MECHANICS
     * ==========================================================================
     */
    let activeSliderImages = [];
    let activeSlideIndex = 0;

    const updateSliderView = () => {
        if (activeSliderImages.length === 0) return;
        modalDOM.sliderImg.src = activeSliderImages[activeSlideIndex];

        // Fix active dot view highlights
        modalDOM.dots.forEach((dot, idx) => {
            if (idx === activeSlideIndex) dot.classList.add('active');
            else dot.classList.remove('active');
        });
    };

    // Listen for clicks inside the shopping cart container row cards
    if (DOM.cartFeedContainer) {
        DOM.cartFeedContainer.addEventListener('click', (event) => {
            // Open popup if user clicks on the image thumbnail or product details text section
            const targetCard = event.target.closest('.cart-line-item-card');
            const isClickOnInteractiveControl =
                event.target.closest('.qty-stepper-control') ||
                event.target.closest('.item-purge-trigger') ||
                event.target.closest('.cart-item-selector-wrapper');

            if (!targetCard || isClickOnInteractiveControl) return;

            // Extract values directly out of the card DOM data references
            const itemCat = targetCard.querySelector('.item-badge-cat').textContent;
            const itemName = targetCard.querySelector('.item-nomenclature').textContent;
            const itemDesc = targetCard.querySelector('.item-spec-summary').textContent;
            const itemPrice = targetCard.querySelector('.item-unit-base-price').textContent.split(' ')[0];
            const itemQty = targetCard.querySelector('.qty-value-display').textContent;
            const primaryImgSrc = targetCard.querySelector('.item-thumb-img').src;

            // Mock 3 clean distinct slider image positions using alternative design view presets
            activeSliderImages = [
                primaryImgSrc,
                "https://images.unsplash.com/photo-1530587191325-3db32d826c18?q=80&w=400&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=400&auto=format&fit=crop"
            ];
            activeSlideIndex = 0;

            // Map data details into the quick view window overlay elements
            modalDOM.catField.textContent = itemCat;
            modalDOM.nameField.textContent = itemName;
            modalDOM.descField.textContent = `${itemDesc}. This item is made entirely out of raw natural plant fibers and fully decomposes within weeks. Customized logo printing prints beautifully over its surface structure grid.`;
            modalDOM.priceField.textContent = itemPrice;
            modalDOM.qtyField.textContent = itemQty;

            // Setup WhatsApp redirect text parameters
            const whatsappTextUrl = encodeURIComponent(`Hello EcoPack team, I need custom support details regarding my cart order configuration for "${itemName}" (Quantity: ${itemQty}). Please advise on production times.`);
            modalDOM.whatsappBtn.href = `https://wa.me/923181561989?text=${whatsappTextUrl}`;

            // Reveal overlay screen views smoothly
            updateSliderView();
            modalDOM.backdrop.classList.add('modal-active');
            modalDOM.backdrop.setAttribute('aria-hidden', 'false');
        });
    }

    // Slider Next & Previous Clicks Loop
    if (modalDOM.nextBtn) {
        modalDOM.nextBtn.addEventListener('click', () => {
            activeSlideIndex = (activeSlideIndex + 1) % activeSliderImages.length;
            updateSliderView();
        });
    }

    if (modalDOM.prevBtn) {
        modalDOM.prevBtn.addEventListener('click', () => {
            activeSlideIndex = (activeSlideIndex - 1 + activeSliderImages.length) % activeSliderImages.length;
            updateSliderView();
        });
    }

    // Close Modal Routines
    const closeQuickPopup = () => {
        modalDOM.backdrop.classList.remove('modal-active');
        modalDOM.backdrop.setAttribute('aria-hidden', 'true');
    };

    if (modalDOM.closeBtn) {
        modalDOM.closeBtn.addEventListener('click', closeQuickPopup);
    }

    if (modalDOM.backdrop) {
        modalDOM.backdrop.addEventListener('click', (e) => {
            if (e.target === modalDOM.backdrop) closeQuickPopup();
        });
    }

    /**
     * ==========================================================================
     * 4. SECURE CHECKOUT FORM POPUP CONTROLLER LOGIC
     * ==========================================================================
     */

    // Close Checkout Modal function loops
    const closeCheckoutPopup = () => {
        checkoutDOM.backdrop.classList.remove('modal-active');
        checkoutDOM.backdrop.setAttribute('aria-hidden', 'true');
        checkoutDOM.form.reset();
    };

    if (checkoutDOM.closeBtn) {
        checkoutDOM.closeBtn.addEventListener('click', closeCheckoutPopup);
    }

    if (checkoutDOM.backdrop) {
        checkoutDOM.backdrop.addEventListener('click', (e) => {
            if (e.target === checkoutDOM.backdrop) closeCheckoutPopup();
        });
    }

    // Handle Checkout Form Submit - places a real order against the backend,
    // built from the user's server-side cart (never from client data), then
    // clears the cart on success.
    if (checkoutDOM.form) {
        checkoutDOM.form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = document.getElementById('placeOrderFinalBtn');
            const customerName = document.getElementById('checkout-name').value;

            const payload = {
                shipping: {
                    fullName: customerName,
                    email: document.getElementById('checkout-email').value,
                    phone: document.getElementById('checkout-phone').value,
                    address: document.getElementById('checkout-address').value,
                    city: document.getElementById('checkout-city').value,
                    country: document.getElementById('checkout-country').value,
                    postalCode: document.getElementById('checkout-postal').value
                },
                notes: document.getElementById('checkout-notes').value
            };

            try {

                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.style.opacity = '0.7';
                }

                await OrderAPI.placeOrder(payload);

                // Success message (showEcoToastMessage renders this via textContent,
                // so user-supplied name can never be interpreted as markup)
                showEcoToastMessage(`Thank you, ${customerName}! Your order has been placed successfully. Payment Method: Cash on Delivery.`);

                cartStorageArray = [];
                closeCheckoutPopup();
                renderCartItems();

            } catch (error) {

                const firstFieldMessage = error.fields && error.fields.length > 0
                    ? error.fields[0].message
                    : null;

                showEcoToastMessage(firstFieldMessage || error.message || 'Unable to place your order. Please try again.', 'error');

            } finally {

                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.style.opacity = '1';
                }

            }
        });
    }

    /**
     * Cart data is only ever loaded/rendered for a logged-in user. The auth
     * check runs asynchronously (see authSession.js), so wait for the
     * "auth:ready" signal instead of racing DOMContentLoaded against it.
     */
    const loadCartForCurrentSession = async () => {

        if (!isLoggedIn) {
            renderCartLoginGate();
            return;
        }

        try {
            const response = await CartAPI.getCart();
            cartStorageArray = response.cart.items.map(mapCartItem);
        } catch (error) {
            cartStorageArray = [];
        }

        renderCartItems();

    };

    window.addEventListener('auth:ready', (e) => {
        isLoggedIn = Boolean(e.detail && e.detail.loggedIn);
        loadCartForCurrentSession();
    });

    // Safe default state until the auth check resolves.
    renderCartLoginGate();
};

// Initialize script routines when DOM content is fully ready
document.addEventListener('DOMContentLoaded', initProductInventorySystem);

/**
 * ECOPACK CONTACT FORM SUBMISSION HANDLER
 */
const initContactForm = () => {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    const submitBtn = document.getElementById('contactSubmitBtn');

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const payload = {
            name: document.getElementById('form-name').value,
            email: document.getElementById('form-email').value,
            subject: document.getElementById('form-subject').value,
            message: document.getElementById('form-msg').value
        };

        try {
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.style.opacity = '0.7';
            }

            const response = await ContactAPI.submit(payload);

            showEcoToastMessage(response.message || 'Your message has been sent!');
            contactForm.reset();

        } catch (error) {

            showEcoToastMessage(error.message || 'Unable to send your message. Please try again.', 'error');

        } finally {

            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
            }

        }
    });
};

document.addEventListener('DOMContentLoaded', initContactForm);

document.addEventListener("DOMContentLoaded", () => {
    Auth.init();
});