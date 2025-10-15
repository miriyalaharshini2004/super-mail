// Super Mall Application - Main JavaScript File

// Global variables
let currentUser = null;
let shops = [];
let offers = [];
let categories = [];
let products = [];
let filteredShops = [];
let filteredOffers = [];
let comparisonList = [];
let currentPage = 'home';

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Super Mall application initializing...');
    
    // Initialize Firebase
    initializeFirebase();
    
    // Initialize logging
    logActivity('app_init', 'Super Mall application initialized');
    
    // Add sample shops for demonstration
    addSampleShops();
    
    // Check current page and initialize accordingly
    const currentPath = window.location.pathname;
    
    if (currentPath.includes('admin/')) {
        currentPage = 'admin';
        initializeAdminPage();
    } else {
        currentPage = 'home';
        initializeHomePage();
    }
    
    // Setup global event listeners
    setupGlobalEventListeners();
    
    // Update admin dropdown UI
    updateAdminDropdownUI();
    
    logActivity('app_ready', 'Application ready');
});

// Add sample shops function for demonstration
function addSampleShops() {
    const sampleShops = [
        {
            id: 'sample-1',
            name: 'Fashion Boutique',
            category: 'Fashion',
            floor: '1st Floor',
            description: 'Trendy clothing and accessories for all ages',
            image: 'https://via.placeholder.com/300x200/4F46E5/ffffff?text=Fashion+Boutique',
            contact: '012-345-6789',
            active: true
        },
        {
            id: 'sample-2', 
            name: 'Tech Hub',
            category: 'Electronics',
            floor: '1st Floor',
            description: 'Latest gadgets and electronics at great prices',
            image: 'https://via.placeholder.com/300x200/059669/ffffff?text=Tech+Hub',
            contact: '012-987-6543',
            active: true
        },
        {
            id: 'sample-3',
            name: 'Beauty Salon',
            category: 'Beauty & Wellness',
            floor: '2nd Floor',
            description: 'Professional beauty services and products',
            image: 'https://via.placeholder.com/300x200/DC2626/ffffff?text=Beauty+Salon',
            contact: '012-456-7890',
            active: true
        },
        {
            id: 'sample-4',
            name: 'Sports Zone',
            category: 'Sports & Fitness',
            floor: '3rd Floor',
            description: 'Sports equipment and fitness gear',
            image: 'https://via.placeholder.com/300x200/EA580C/ffffff?text=Sports+Zone',
            contact: '012-321-0987',
            active: true
        },
        {
            id: 'sample-5',
            name: 'Cozy Cafe',
            category: 'Food & Beverage',
            floor: '4th Floor',
            description: 'Delicious coffee and pastries in a cozy atmosphere',
            image: 'https://via.placeholder.com/300x200/7C2D12/ffffff?text=Cozy+Cafe',
            contact: '012-654-3210',
            active: true
        },
        {
            id: 'sample-6',
            name: 'Kids World',
            category: 'Kids & Toys',
            floor: '2nd Floor',
            description: 'Toys, games, and children\'s clothing',
            image: 'https://via.placeholder.com/300x200/7C3AED/ffffff?text=Kids+World',
            contact: '012-789-0123',
            active: true
        }
    ];
    
    // Add sample shops to the shops array
    shops.push(...sampleShops);
    console.log('Sample shops added for demonstration');
}

// Initialize Firebase
function initializeFirebase() {
    try {
        // Firebase is already initialized in firebase-config.js
        console.log('Firebase initialization check passed');
        logActivity('firebase_init', 'Firebase initialized successfully');
    } catch (error) {
        console.error('Firebase initialization failed:', error);
        logError('firebase_init_error', error);
    }
}

// Initialize Home Page
function initializeHomePage() {
    logActivity('home_init', 'Initializing home page');
    
    // Initialize mobile navigation
    initializeMobileNavigation();
    
    // Initialize search functionality
    initializeSearch();
    
    // Initialize category and floor filters
    initializeFilters();
    
    // Initialize product comparison
    initializeProductComparison();
    
    // Initialize scroll animations
    initializeScrollAnimations();
    
    // Load initial data
    loadHomePageData();
}

// Initialize Admin Page
function initializeAdminPage() {
    logActivity('admin_init', 'Initializing admin page');
    // Admin initialization is handled in admin-dashboard.js
}

// Initialize home page components
function initializeHomePage() {
    // Setup mobile navigation
    setupMobileNavigation();
    
    // Initialize search functionality
    initializeSearch();
    
    // Setup scroll animations
    setupScrollAnimations();
    
    // Initialize product comparison
    initializeProductComparison();
}

// Setup mobile navigation
function setupMobileNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
            
            // Log navigation activity
            if (typeof logActivity === 'function') {
                logActivity('mobile_nav_toggle', 'Mobile navigation toggled');
            }
        });
        
        // Close menu when clicking on links
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// Initialize search functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.querySelector('.search-bar button');
    
    if (searchInput) {
        // Add search functionality
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    if (searchButton) {
        searchButton.addEventListener('click', performSearch);
    }
}

// Perform search
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';
    
    if (!searchTerm) {
        displayMessage('Please enter a search term', 'warning');
        return;
    }
    
    // Log search activity
    if (typeof logActivity === 'function') {
        logActivity('search_performed', `Search performed for: ${searchTerm}`);
    }
    
    // Filter shops and offers based on search term
    filterContent(searchTerm);
}

// Filter content based on search term
function filterContent(searchTerm) {
    const filteredShops = shops.filter(shop => 
        shop.name.toLowerCase().includes(searchTerm) ||
        shop.category.toLowerCase().includes(searchTerm) ||
        shop.description.toLowerCase().includes(searchTerm)
    );
    
    const filteredOffers = offers.filter(offer =>
        offer.title.toLowerCase().includes(searchTerm) ||
        offer.description.toLowerCase().includes(searchTerm) ||
        offer.shopName.toLowerCase().includes(searchTerm)
    );
    
    // Update UI with filtered results
    displayShops(filteredShops);
    displayOffers(filteredOffers);
    
    // Show results message
    const totalResults = filteredShops.length + filteredOffers.length;
    displayMessage(`Found ${totalResults} results for "${searchTerm}"`, 'info');
}

// Filter by category
function filterByCategory(category) {
    console.log('Filter by category called with:', category);
    
    if (!category) {
        displayShops(shops);
        displayOffers(offers);
        return;
    }
    
    const filteredShops = shops.filter(shop => shop.category === category);
    const filteredOffers = offers.filter(offer => offer.category === category);
    
    displayShops(filteredShops);
    displayOffers(filteredOffers);
    
    // Log filter activity
    if (typeof logActivity === 'function') {
        logActivity('category_filter', `Filtered by category: ${category}`);
    }
}

// Filter by floor
function filterByFloor(floor) {
    if (!floor) {
        filteredShops = shops;
    } else {
        filteredShops = shops.filter(shop => shop.floor === floor);
    }
    
    displayShops(filteredShops);
    
    // Update active filter display
    updateActiveFilterDisplay();
    
    // Log activity
    logActivity('floor_filter', `Filtered by floor: ${floor}`);
}

// Filter by both category and floor
function filterByCategoryAndFloor(category, floor) {
    if (!category && !floor) {
        filteredShops = shops;
    } else if (category && floor) {
        filteredShops = shops.filter(shop => shop.category === category && shop.floor === floor);
    } else if (category) {
        filteredShops = shops.filter(shop => shop.category === category);
    } else {
        filteredShops = shops.filter(shop => shop.floor === floor);
    }
    
    displayShops(filteredShops);
    
    // Update filter dropdowns to match
    const categoryFilter = document.getElementById('categoryFilter');
    const floorFilter = document.getElementById('floorFilter');
    
    if (categoryFilter) categoryFilter.value = category || '';
    if (floorFilter) floorFilter.value = floor || '';
    
    // Update active filter display
    updateActiveFilterDisplay();
    
    // Log activity
    logActivity('category_floor_filter', `Filtered by category: ${category} and floor: ${floor}`);
}

// Toggle floor content
function toggleFloor(floorNumber) {
    const content = document.getElementById(`floor-${floorNumber}-content`);
    const toggle = document.querySelector(`[data-floor="${floorNumber}"] .floor-toggle i`);
    
    if (content && toggle) {
        if (content.classList.contains('active')) {
            content.classList.remove('active');
            toggle.classList.remove('fa-chevron-up');
            toggle.classList.add('fa-chevron-down');
        } else {
            content.classList.add('active');
            toggle.classList.remove('fa-chevron-down');
            toggle.classList.add('fa-chevron-up');
            
            // Load shops for this floor when expanding
            displayShopsForFloor(floorNumber);
        }
    }
}

// Display shops for a specific floor
function displayShopsForFloor(floorNumber) {
    const floorContent = document.getElementById(`floor-${floorNumber}-content`);
    if (!floorContent) return;
    
    // Find existing shops container or create one
    let shopsContainer = floorContent.querySelector('.floor-shops');
    if (!shopsContainer) {
        shopsContainer = document.createElement('div');
        shopsContainer.className = 'floor-shops';
        floorContent.appendChild(shopsContainer);
    }
    
    // Filter shops by floor
    const floorShops = shops.filter(shop => shop.floor == floorNumber);
    
    if (floorShops.length === 0) {
        shopsContainer.innerHTML = '<p class="no-shops">No shops available on this floor yet.</p>';
        return;
    }
    
    // Group shops by category
    const shopsByCategory = {};
    floorShops.forEach(shop => {
        if (!shopsByCategory[shop.category]) {
            shopsByCategory[shop.category] = [];
        }
        shopsByCategory[shop.category].push(shop);
    });
    
    // Display shops organized by category
    let html = '<div class="floor-shops-by-category">';
    
    Object.keys(shopsByCategory).forEach(category => {
        const categoryShops = shopsByCategory[category];
        html += `
            <div class="floor-category-section">
                <div class="floor-category-title" onclick="filterByCategoryAndFloor('${category}', '${floor}')" style="cursor: pointer; user-select: none;">
                    <i class="${categoryIcon}"></i>
                    ${category}
                    <span style="margin-left: auto; color: #6b7280; font-size: 0.875rem;">
                        View all ${categoryShops.length} shops
                    </span>
                </div>
                <div class="floor-category-shops">
                    ${categoryShops.map(shop => `
                        <div class="floor-shop-item" onclick="viewShopDetails('${shop.id}')">
                            <div class="floor-shop-image">
                                <img src="${shop.image || 'images/shop-placeholder.jpg'}" alt="${shop.name}" onerror="this.src='images/shop-placeholder.jpg'">
                            </div>
                            <div class="floor-shop-info">
                                <h5>${shop.name}</h5>
                                <p>${shop.description || 'No description available'}</p>
                                <div class="floor-shop-contact">
                                    <small><i class="fas fa-phone"></i> ${shop.contact || 'No contact'}</small>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    shopsContainer.innerHTML = html;
}

// Get category icon
function getCategoryIcon(category) {
    const icons = {
        'clothing': 'tshirt',
        'shoes': 'shoe-prints',
        'accessories': 'gem',
        'beauty': 'spa',
        'electronics': 'laptop',
        'home': 'home',
        'appliances': 'blender',
        'gaming': 'gamepad',
        'food': 'utensils',
        'cafe': 'coffee',
        'entertainment': 'film',
        'ice-cream': 'ice-cream',
        'sports': 'running',
        'books': 'book',
        'toys': 'puzzle-piece',
        'services': 'cogs'
    };
    
    return icons[category.toLowerCase()] || 'tag';
}

// Load Home Page Data
async function loadHomePageData() {
    try {
        logActivity('data_load_start', 'Loading home page data');
        
        // Show loading state
        showLoadingState();
        
        // Load shops
        const shopsResult = await firebaseUtils.getDocuments('shops', [], { field: 'name', direction: 'asc' });
        if (shopsResult.success) {
            shops = shopsResult.data;
            filteredShops = [...shops];
            displayShops(shops);
        }
        
        // Load offers
        const offersResult = await firebaseUtils.getDocuments('offers', 
            [{ field: 'validUntil', operator: '>=', value: new Date() }], 
            { field: 'createdAt', direction: 'desc' }, 
            10
        );
        if (offersResult.success) {
            offers = offersResult.data;
            filteredOffers = [...offers];
            displayOffers(offers);
        }
        
        // Load categories
        const categoriesResult = await firebaseUtils.getDocuments('categories', [], { field: 'name', direction: 'asc' });
        if (categoriesResult.success) {
            categories = categoriesResult.data;
            displayCategories(categories);
        }
        
        // Load products
        const productsResult = await firebaseUtils.getDocuments('products', [], { field: 'name', direction: 'asc' });
        if (productsResult.success) {
            products = productsResult.data;
            displayProducts(products);
        }
        
        // Hide loading state
        hideLoadingState();
        
        logActivity('data_load_complete', `Loaded ${shops.length} shops, ${offers.length} offers, ${categories.length} categories, ${products.length} products`);
        
    } catch (error) {
        console.error('Error loading home page data:', error);
        logError('data_load_error', error);
        hideLoadingState();
        displayMessage('Error loading data. Please refresh the page.', 'error');
    }
}

// Display shops in the UI
function displayShops(shopsToDisplay = filteredShops) {
    const shopsContainer = document.getElementById('shopsContainer');
    if (!shopsContainer) return;
    
    if (shopsToDisplay.length === 0) {
        shopsContainer.innerHTML = '<p class="no-results">No shops found.</p>';
        return;
    }
    
    shopsContainer.innerHTML = shopsToDisplay.map(shop => `
        <div class="shop-card" data-shop-id="${shop.id}">
            <div class="shop-image">
                <img src="${shop.image || 'images/shop-placeholder.jpg'}" alt="${shop.name}" onerror="this.src='images/shop-placeholder.jpg'">
                <div class="shop-badge">${shop.category}</div>
            </div>
            <div class="shop-info">
                <h3 class="shop-name">${shop.name}</h3>
                <p class="shop-category">${shop.category}</p>
                <p class="shop-floor">Floor ${shop.floor}</p>
                <p class="shop-description">${shop.description || 'No description available'}</p>
                <div class="shop-actions">
                    <button class="btn-small btn-primary" onclick="viewShopDetails('${shop.id}')">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                    <button class="btn-small btn-secondary" onclick="viewShopOffers('${shop.id}')">
                        <i class="fas fa-tags"></i> View Offers
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    logActivity('shops_displayed', `Displayed ${shopsToDisplay.length} shops`);
}

// Display offers in the UI
function displayOffers(offersToDisplay = filteredOffers) {
    const offersContainer = document.getElementById('offersContainer');
    if (!offersContainer) return;
    
    if (offersToDisplay.length === 0) {
        offersContainer.innerHTML = '<p class="no-results">No active offers found.</p>';
        return;
    }
    
    offersContainer.innerHTML = offersToDisplay.map(offer => `
        <div class="offer-card" data-offer-id="${offer.id}">
            <div class="offer-image">
                <img src="${offer.image || 'images/offer-placeholder.jpg'}" alt="${offer.title}" onerror="this.src='images/offer-placeholder.jpg'">
                <div class="discount-badge">${offer.discount}% OFF</div>
            </div>
            <div class="offer-info">
                <h3 class="offer-title">${offer.title}</h3>
                <p class="offer-shop">${offer.shopName || 'Unknown Shop'}</p>
                <p class="offer-description">${offer.description || 'No description available'}</p>
                <p class="offer-validity">Valid until: ${formatDate(offer.validUntil)}</p>
                <div class="offer-actions">
                    <button class="btn btn-primary" onclick="viewOfferDetails('${offer.id}')">View Details</button>
                    <button class="btn btn-secondary" onclick="addToComparison('${offer.id}')">Compare</button>
                </div>
            </div>
        </div>
    `).join('');
    
    logActivity('offers_displayed', `Displayed ${offersToDisplay.length} offers`);
}

// Display categories in the UI
function displayCategories(categoriesToDisplay) {
    const categoriesContainer = document.getElementById('categories-container');
    if (!categoriesContainer) return;
    
    categoriesContainer.innerHTML = '';
    
    if (categoriesToDisplay.length === 0) {
        categoriesContainer.innerHTML = '<p class="no-data">No categories available</p>';
        return;
    }
    
    categoriesToDisplay.forEach(category => {
        const categoryCard = createCategoryCard(category);
        categoriesContainer.appendChild(categoryCard);
    });
    
    logActivity('categories_displayed', `Displayed ${categoriesToDisplay.length} categories`);
}

// Display products
function displayProducts(productsToDisplay = products) {
    const productsContainer = document.getElementById('products-container');
    if (!productsContainer) return;
    
    productsContainer.innerHTML = '';
    
    if (productsToDisplay.length === 0) {
        productsContainer.innerHTML = '<p class="no-data">No products available</p>';
        return;
    }
    
    productsToDisplay.forEach(product => {
        const productCard = createProductCard(product);
        productsContainer.appendChild(productCard);
    });
    
    logActivity('products_displayed', `Displayed ${productsToDisplay.length} products`);
}

// Create category card
function createCategoryCard(category) {
    const card = document.createElement('div');
    card.className = 'category-card';
    card.innerHTML = `
        <div class="category-icon">
            <i class="fas fa-${category.icon || 'tag'}"></i>
        </div>
        <h3>${category.name}</h3>
        <p>${category.description || 'No description available'}</p>
        <div class="category-count">${getShopCountByCategory(category.name)} shops</div>
    `;
    
    card.addEventListener('click', () => filterByCategory(category.name));
    return card;
}

// Create product card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image || 'images/product-placeholder.jpg'}" alt="${product.name}" onerror="this.src='images/product-placeholder.jpg'">
            <div class="product-category">${product.category}</div>
        </div>
        <div class="product-info">
            <h3>${product.name}</h3>
            <p class="product-description">${product.description || 'No description available'}</p>
            <p class="product-price">${formatCurrency(product.price)}</p>
            <p class="product-shop">${product.shopName || 'Unknown Shop'}</p>
            <div class="product-actions">
                <button class="btn btn-primary" onclick="viewProductDetails('${product.id}')">View Details</button>
                <button class="btn btn-secondary" onclick="addToComparison('${product.id}')">Compare</button>
            </div>
        </div>
    `;
    return card;
}

// View shop details
function viewShop(shopId) {
    const shop = shops.find(s => s.id === shopId);
    if (!shop) return;
    
    // Log activity
    if (typeof logActivity === 'function') {
        logActivity('shop_viewed', `Shop viewed: ${shop.name}`);
    }
    
    // Create and show modal with shop details
    showShopModal(shop);
}

// Show shop modal with details
function showShopModal(shop) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
            <h2>${shop.name}</h2>
            <div class="shop-details">
                <p><strong>Category:</strong> ${shop.category}</p>
                <p><strong>Floor:</strong> ${shop.floor}</p>
                <p><strong>Description:</strong> ${shop.description || 'No description available'}</p>
                <p><strong>Contact:</strong> ${shop.contact || 'No contact information'}</p>
                <p><strong>Opening Hours:</strong> ${shop.openingHours || 'Not specified'}</p>
            </div>
            <div class="modal-buttons">
                <button class="btn-primary" onclick="this.closest('.modal').remove()">Close</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Compare products
function compareProducts(shopId) {
    const shop = shops.find(s => s.id === shopId);
    if (!shop) return;
    
    // Log activity
    if (typeof logActivity === 'function') {
        logActivity('product_comparison', `Product comparison initiated for shop: ${shop.name}`);
    }
    
    // Show comparison modal
    showComparisonModal(shop);
}

// Show comparison modal
function showComparisonModal(shop) {
    const modal = document.getElementById('comparisonModal');
    if (!modal) return;
    
    const comparisonContent = document.getElementById('comparisonContent');
    comparisonContent.innerHTML = `
        <h3>Product Comparison - ${shop.name}</h3>
        <div class="comparison-table">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Features</th>
                        <th>Rating</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Sample Product 1</td>
                        <td>$99.99</td>
                        <td>High quality, Durable</td>
                        <td>4.5/5</td>
                    </tr>
                    <tr>
                        <td>Sample Product 2</td>
                        <td>$149.99</td>
                        <td>Premium quality, Advanced features</td>
                        <td>4.8/5</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p><em>Note: This is a demo comparison. Real product data would be loaded from the database.</em></p>
    `;
    
    modal.style.display = 'block';
}

// Close comparison modal
function closeComparisonModal() {
    const modal = document.getElementById('comparison-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Setup scroll animations
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe cards for animation
    const cards = document.querySelectorAll('.shop-card, .offer-card, .category-card');
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// Initialize mobile navigation
function initializeMobileNavigation() {
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            logActivity('mobile_menu_toggle', 'Mobile menu toggled');
        });
    }
}

// Initialize search functionality
function initializeSearch() {
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    
    if (searchInput && searchButton) {
        searchButton.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

// Perform search
function performSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        // Reset to show all
        filteredShops = [...shops];
        filteredOffers = [...offers];
    } else {
        // Filter shops and offers
        filteredShops = shops.filter(shop => 
            shop.name.toLowerCase().includes(searchTerm) ||
            shop.category.toLowerCase().includes(searchTerm) ||
            shop.description.toLowerCase().includes(searchTerm)
        );
        
        filteredOffers = offers.filter(offer =>
            offer.title.toLowerCase().includes(searchTerm) ||
            offer.description.toLowerCase().includes(searchTerm) ||
            offer.shopName.toLowerCase().includes(searchTerm)
        );
    }
    
    displayShops();
    displayOffers();
    
    logActivity('search_performed', `Search performed: "${searchTerm}"`);
}

// Initialize filters
function initializeFilters() {
    // Category filter
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', applyFilters);
    }
    
    // Floor filter
    const floorFilter = document.getElementById('floor-filter');
    if (floorFilter) {
        floorFilter.addEventListener('change', applyFilters);
    }
    
    // Clear filters button
    const clearFilters = document.getElementById('clear-filters');
    if (clearFilters) {
        clearFilters.addEventListener('click', clearAllFilters);
    }
}

// Apply filters
function applyFilters() {
    const categoryFilter = document.getElementById('category-filter');
    const floorFilter = document.getElementById('floor-filter');
    
    let categoryValue = categoryFilter ? categoryFilter.value : '';
    let floorValue = floorFilter ? floorFilter.value : '';
    
    // Filter shops
    filteredShops = shops.filter(shop => {
        let categoryMatch = !categoryValue || shop.category === categoryValue;
        let floorMatch = !floorValue || shop.floor === floorValue;
        return categoryMatch && floorMatch;
    });
    
    // Filter offers
    filteredOffers = offers.filter(offer => {
        if (categoryValue) {
            const shop = shops.find(s => s.id === offer.shopId);
            return shop && shop.category === categoryValue;
        }
        return true;
    });
    
    displayShops();
    displayOffers();
    
    logActivity('filters_applied', `Filters applied: Category=${categoryValue}, Floor=${floorValue}`);
}

// Filter by category
function filterByCategory(categoryName) {
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
        categoryFilter.value = categoryName;
        applyFilters();
    }
}

// Clear all filters
function clearAllFilters() {
    const categoryFilter = document.getElementById('category-filter');
    const floorFilter = document.getElementById('floor-filter');
    
    if (categoryFilter) categoryFilter.value = '';
    if (floorFilter) floorFilter.value = '';
    
    filteredShops = [...shops];
    filteredOffers = [...offers];
    
    displayShops();
    displayOffers();
    
    logActivity('filters_cleared', 'All filters cleared');
}

// Get shop count by category
function getShopCountByCategory(categoryName) {
    return shops.filter(shop => shop.category === categoryName).length;
}

// Initialize product comparison
function initializeProductComparison() {
    const comparisonModal = document.getElementById('comparison-modal');
    if (comparisonModal) {
        // Setup comparison modal close button
        const closeBtn = comparisonModal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                comparisonModal.style.display = 'none';
            });
        }
    }
}

// Add to comparison
function addToComparison(itemId) {
    const item = products.find(p => p.id === itemId) || offers.find(o => o.id === itemId);
    if (!item) return;
    
    // Check if already in comparison
    if (comparisonList.find(c => c.id === itemId)) {
        displayMessage('Item already in comparison list', 'warning');
        return;
    }
    
    // Add to comparison list
    comparisonList.push(item);
    
    // Update comparison UI
    updateComparisonUI();
    
    logActivity('comparison_added', `Added ${item.name || item.title} to comparison`);
    displayMessage('Item added to comparison', 'success');
}

// Remove from comparison
function removeFromComparison(itemId) {
    comparisonList = comparisonList.filter(item => item.id !== itemId);
    updateComparisonUI();
    logActivity('comparison_removed', `Removed item from comparison`);
}

// Update comparison UI
function updateComparisonUI() {
    const comparisonCount = document.getElementById('comparison-count');
    const comparisonButton = document.getElementById('comparison-button');
    
    if (comparisonCount) {
        comparisonCount.textContent = comparisonList.length;
    }
    
    if (comparisonButton) {
        comparisonButton.style.display = comparisonList.length > 0 ? 'block' : 'none';
    }
}

// Show comparison
function showComparison() {
    if (comparisonList.length === 0) {
        displayMessage('No items to compare', 'warning');
        return;
    }
    
    const modal = document.getElementById('comparison-modal');
    const content = document.getElementById('comparison-content');
    
    if (!modal || !content) return;
    
    // Generate comparison table
    content.innerHTML = generateComparisonTable();
    
    modal.style.display = 'block';
    logActivity('comparison_viewed', `Viewed comparison with ${comparisonList.length} items`);
}

// Generate comparison table
function generateComparisonTable() {
    if (comparisonList.length === 0) return '<p>No items to compare</p>';
    
    let html = '<table class="comparison-table">';
    html += '<thead><tr><th>Feature</th>';
    
    comparisonList.forEach(item => {
        html += `<th>${item.name || item.title}</th>`;
    });
    
    html += '</tr></thead><tbody>';
    
    // Add comparison rows
    const features = ['Price', 'Category', 'Shop', 'Rating', 'Description'];
    
    features.forEach(feature => {
        html += `<tr><td><strong>${feature}</strong></td>`;
        comparisonList.forEach(item => {
            let value = '';
            switch(feature) {
                case 'Price':
                    value = formatCurrency(item.price || 0);
                    break;
                case 'Category':
                    value = item.category || 'N/A';
                    break;
                case 'Shop':
                    value = item.shopName || 'N/A';
                    break;
                case 'Rating':
                    value = item.rating ? `${item.rating}/5` : 'N/A';
                    break;
                case 'Description':
                    value = item.description || 'No description';
                    break;
            }
            html += `<td>${value}</td>`;
        });
        html += '</tr>';
    });
    
    html += '</tbody></table>';
    html += '<button class="btn btn-danger" onclick="clearComparison()">Clear Comparison</button>';
    
    return html;
}

// Clear comparison
function clearComparison() {
    comparisonList = [];
    updateComparisonUI();
    
    const modal = document.getElementById('comparison-modal');
    if (modal) {
        modal.style.display = 'none';
    }
    
    logActivity('comparison_cleared', 'Comparison list cleared');
}

// Scroll to section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
        
        // Log activity
        if (typeof logActivity === 'function') {
            logActivity('section_navigation', `Scrolled to section: ${sectionId}`);
        }
    }
}

// Display message to user
function displayMessage(message, type = 'info') {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.textContent = message;
    
    // Style the message
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    // Set background color based on type
    const colors = {
        info: '#2563eb',
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444'
    };
    
    messageDiv.style.backgroundColor = colors[type] || colors.info;
    
    // Add to page
    document.body.appendChild(messageDiv);
    
    // Animate in
    setTimeout(() => {
        messageDiv.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after delay
    setTimeout(() => {
        messageDiv.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 300);
    }, 3000);
}

// Utility function to format dates
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Utility function to format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Initialize admin dashboard (placeholder)
function initializeAdminDashboard() {
    console.log('Admin dashboard initialization would go here');
}

// Admin dropdown functionality
function toggleAdminDropdown() {
    const dropdown = document.querySelector('.admin-dropdown');
    const menu = document.getElementById('adminDropdownMenu');
    
    dropdown.classList.toggle('active');
    
    // Close dropdown when clicking outside
    if (dropdown.classList.contains('active')) {
        document.addEventListener('click', closeAdminDropdownOutside);
    } else {
        document.removeEventListener('click', closeAdminDropdownOutside);
    }
}

// Update admin dropdown based on authentication status
function updateAdminDropdownUI() {
    const dropdown = document.querySelector('.admin-dropdown');
    const storedUser = sessionStorage.getItem('currentUser');
    const isAdmin = sessionStorage.getItem('isAdmin') === 'true';
    
    if (storedUser && isAdmin) {
        const userData = JSON.parse(storedUser);
        // User is logged in as admin
        dropdown.classList.add('admin-logged-in');
        
        // Update dropdown items visibility
        const loginItem = dropdown.querySelector('a[href="admin/login.html"]');
        const dashboardItem = dropdown.querySelector('a[href="admin/dashboard.html"]');
        const logoutItem = dropdown.querySelector('a[onclick*="logoutAdmin"]');
        
        if (loginItem) loginItem.style.display = 'none';
        if (dashboardItem) dashboardItem.style.display = 'flex';
        if (logoutItem) logoutItem.style.display = 'flex';
        
        // Update toggle text to show admin name
        const toggleText = dropdown.querySelector('.admin-dropdown-toggle span');
        if (toggleText) {
            toggleText.textContent = userData.displayName || userData.email.split('@')[0];
        }
    } else {
        // User is not logged in or not admin
        dropdown.classList.remove('admin-logged-in');
        
        // Reset dropdown items visibility
        const loginItem = dropdown.querySelector('a[href="admin/login.html"]');
        const dashboardItem = dropdown.querySelector('a[href="admin/dashboard.html"]');
        const logoutItem = dropdown.querySelector('a[onclick*="logoutAdmin"]');
        
        if (loginItem) loginItem.style.display = 'flex';
        if (dashboardItem) dashboardItem.style.display = 'none';
        if (logoutItem) logoutItem.style.display = 'none';
        
        // Reset toggle text
        const toggleText = dropdown.querySelector('.admin-dropdown-toggle span');
        if (toggleText) {
            toggleText.textContent = 'Admin';
        }
    }
}

function closeAdminDropdownOutside(event) {
    const dropdown = document.querySelector('.admin-dropdown');
    const menu = document.getElementById('adminDropdownMenu');
    
    if (!dropdown.contains(event.target)) {
        dropdown.classList.remove('active');
        document.removeEventListener('click', closeAdminDropdownOutside);
    }
}

function logoutAdmin() {
    // Check if admin-auth.js functions are available
    if (typeof logoutAdmin === 'function') {
        // Use the admin-auth.js logout function
        logoutAdmin();
    } else {
        // Fallback logout functionality
        sessionStorage.removeItem('currentUser');
        sessionStorage.removeItem('isAdmin');
        
        // Show logout message
        displayMessage('Logged out successfully', 'success');
        
        // Close dropdown
        document.querySelector('.admin-dropdown').classList.remove('active');
        
        logActivity('logout_success', 'User logged out from main page');
    }
    
    return false; // Prevent default link behavior
}

// View shop details
function viewShopDetails(shopId) {
    const shop = shops.find(s => s.id === shopId);
    if (shop) {
        // Create and show shop details modal
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${shop.name}</h3>
                    <span class="close">&times;</span>
                </div>
                <div class="modal-body">
                    <p><strong>Floor:</strong> ${shop.floor}</p>
                    <p><strong>Category:</strong> ${shop.category}</p>
                    <p><strong>Description:</strong> ${shop.description || 'No description available'}</p>
                    <p><strong>Contact:</strong> ${shop.contact || 'No contact information'}</p>
                    <p><strong>Hours:</strong> ${shop.hours || 'Hours not specified'}</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.style.display = 'block';
        
        // Close modal functionality
        const closeBtn = modal.querySelector('.close');
        closeBtn.onclick = () => modal.remove();
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        
        logActivity('shop_details_viewed', `Viewed details for shop: ${shop.name}`);
    }
}

// View shop offers
function viewShopOffers(shopId) {
    const shopOffers = offers.filter(offer => offer.shopId === shopId);
    const shop = shops.find(s => s.id === shopId);
    
    if (shop) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Offers from ${shop.name}</h3>
                    <span class="close">&times;</span>
                </div>
                <div class="modal-body">
                    ${shopOffers.length > 0 ? 
                        shopOffers.map(offer => `
                            <div class="offer-item">
                                <h4>${offer.title}</h4>
                                <p>${offer.description}</p>
                                <p><strong>Discount:</strong> ${offer.discount}</p>
                                <p><strong>Valid until:</strong> ${formatDate(offer.validUntil)}</p>
                            </div>
                        `).join('') :
                        '<p>No offers available for this shop.</p>'
                    }
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.style.display = 'block';
        
        // Close modal functionality
        const closeBtn = modal.querySelector('.close');
        closeBtn.onclick = () => modal.remove();
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        
        logActivity('shop_offers_viewed', `Viewed offers for shop: ${shop.name}`);
    }
}

// View offer details
function viewOfferDetails(offerId) {
    const offer = offers.find(o => o.id === offerId);
    if (offer) {
        const shop = shops.find(s => s.id === offer.shopId);
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${offer.title}</h3>
                    <span class="close">&times;</span>
                </div>
                <div class="modal-body">
                    <p><strong>Shop:</strong> ${shop ? shop.name : 'Unknown Shop'}</p>
                    <p><strong>Description:</strong> ${offer.description}</p>
                    <p><strong>Discount:</strong> ${offer.discount}</p>
                    <p><strong>Valid until:</strong> ${formatDate(offer.validUntil)}</p>
                    <p><strong>Terms:</strong> ${offer.terms || 'No special terms'}</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.style.display = 'block';
        
        // Close modal functionality
        const closeBtn = modal.querySelector('.close');
        closeBtn.onclick = () => modal.remove();
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        
        logActivity('offer_details_viewed', `Viewed offer details: ${offer.title}`);
    }
}

// Setup global event listeners
function setupGlobalEventListeners() {
    // Setup navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const sectionId = href.substring(1);
                scrollToSection(sectionId);
            }
        });
    });

    // Setup category card clicks
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const onclickAttr = this.getAttribute('onclick');
            const category = onclickAttr ? onclickAttr.match(/filterByCategory\('([^']+)'\)/)?.[1] : null;
            if (category) {
                filterByCategory(category);
            }
        });
        // Add cursor pointer to indicate clickable
        card.style.cursor = 'pointer';
    });

    // Setup scroll animations
    setupScrollAnimations();
    
    // Setup modal close buttons
    const closeButtons = document.querySelectorAll('.close');
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });

    // Close modals when clicking outside
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.style.display = 'none';
            }
        });
    });

    logActivity('global_listeners_setup', 'Global event listeners initialized');
}

// Export functions to global scope
window.performSearch = performSearch;
window.filterByCategory = filterByCategory;
window.filterByFloor = filterByFloor;
window.filterByCategoryAndFloor = filterByCategoryAndFloor;
window.viewShop = viewShop;
window.viewShopDetails = viewShopDetails;
window.viewShopOffers = viewShopOffers;
window.viewOfferDetails = viewOfferDetails;
window.addToComparison = addToComparison;
window.showComparison = showComparison;
window.closeComparisonModal = closeComparisonModal;
window.scrollToSection = scrollToSection;
window.toggleFloor = toggleFloor;
window.toggleAdminDropdown = toggleAdminDropdown;
window.logoutAdmin = logoutAdmin;
window.updateAdminDropdownUI = updateAdminDropdownUI;