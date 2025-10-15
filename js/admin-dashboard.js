// Admin Dashboard JavaScript for Super Mall

// Global variables for dashboard
let dashboardData = {
    shops: [],
    offers: [],
    categories: [],
    products: [],
    analytics: {}
};

let currentSection = 'overview';
let currentEditingId = null;

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin dashboard initialized');
    
    // Check authentication first
    checkAdminAuthentication().then(() => {
        // Initialize dashboard components
        initializeDashboardComponents();
        
        // Load dashboard data
        loadDashboardData();
        
        // Setup dashboard event listeners
        setupDashboardEventListeners();
        
        // Initialize charts
        initializeCharts();
        
        // Log dashboard initialization
        if (typeof logActivity === 'function') {
            logActivity('dashboard_init', 'Admin dashboard initialized successfully');
        }
    }).catch(error => {
        console.error('Dashboard initialization error:', error);
        
        // Log error
        if (typeof logActivity === 'function') {
            logActivity('dashboard_init_error', `Dashboard initialization error: ${error.message}`);
        }
        
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
    });
});

// Initialize dashboard components
function initializeDashboardComponents() {
    // Setup sidebar navigation
    setupSidebarNavigation();
    
    // Setup modal functionality
    setupModals();
    
    // Setup form validation
    setupFormValidation();
    
    // Setup data tables
    setupDataTables();
}

// Setup sidebar navigation
function setupSidebarNavigation() {
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    const sections = document.querySelectorAll('.dashboard-section');
    
    console.log('Setting up sidebar navigation, found', navItems.length, 'nav items');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Nav item clicked:', this.textContent.trim());
            
            // Get the section from the onclick attribute
            const onclickAttr = this.getAttribute('onclick');
            const targetSection = onclickAttr ? onclickAttr.match(/showSection\('([^']+)'\)/)?.[1] : null;
            
            console.log('Target section:', targetSection);
            
            if (targetSection) {
                showSection(targetSection);
                
                // Update active nav item
                navItems.forEach(i => i.classList.remove('active'));
                this.classList.add('active');
                
                // Log navigation
                if (typeof logActivity === 'function') {
                    logActivity('dashboard_navigation', `Navigated to section: ${targetSection}`);
                }
            }
        });
        
        // Add cursor pointer to indicate clickable
        item.style.cursor = 'pointer';
    });
    
    // Show default section
    showSection('overview');
}

// Show specific dashboard section
function showSection(sectionName) {
    const sections = document.querySelectorAll('.dashboard-section');
    
    // Hide all sections
    sections.forEach(section => {
        section.style.display = 'none';
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.style.display = 'block';
        currentSection = sectionName;
        
        // Load section-specific data if needed
        loadSectionData(sectionName);
    }
}

// Load section-specific data
async function loadSectionData(sectionName) {
    try {
        switch (sectionName) {
            case 'overview':
                await loadOverviewData();
                break;
            case 'shops':
                await loadShopsData();
                break;
            case 'offers':
                await loadOffersData();
                break;
            case 'categories':
                await loadCategoriesData();
                break;
            case 'products':
                await loadProductsData();
                break;
            case 'analytics':
                await loadAnalyticsData();
                break;
        }
    } catch (error) {
        console.error(`Error loading ${sectionName} data:`, error);
        
        // Log error
        if (typeof logActivity === 'function') {
            logActivity('section_data_error', `Error loading ${sectionName} data: ${error.message}`);
        }
    }
}

// Load overview data
async function loadOverviewData() {
    try {
        // Get statistics
        const stats = await getDashboardStats();
        updateOverviewStats(stats);
        
        // Get recent activities
        const activities = await getRecentActivities();
        updateRecentActivities(activities);
        
    } catch (error) {
        console.error('Error loading overview data:', error);
    }
}

// Get dashboard statistics
async function getDashboardStats() {
    try {
        const stats = {
            totalShops: 0,
            totalOffers: 0,
            totalCategories: 0,
            totalProducts: 0,
            activeShops: 0,
            activeOffers: 0
        };
        
        // Count shops
        const shopsSnapshot = await firebase.firestore().collection('shops').get();
        stats.totalShops = shopsSnapshot.size;
        
        // Count active shops (shops with offers)
        const activeShopsSnapshot = await firebase.firestore().collection('shops')
            .where('isActive', '==', true).get();
        stats.activeShops = activeShopsSnapshot.size;
        
        // Count offers
        const offersSnapshot = await firebase.firestore().collection('offers').get();
        stats.totalOffers = offersSnapshot.size;
        
        // Count active offers
        const now = new Date();
        const activeOffersSnapshot = await firebase.firestore().collection('offers')
            .where('validUntil', '>=', now).get();
        stats.activeOffers = activeOffersSnapshot.size;
        
        // Count categories
        const categoriesSnapshot = await firebase.firestore().collection('categories').get();
        stats.totalCategories = categoriesSnapshot.size;
        
        // Count products
        const productsSnapshot = await firebase.firestore().collection('products').get();
        stats.totalProducts = productsSnapshot.size;
        
        return stats;
        
    } catch (error) {
        console.error('Error getting dashboard stats:', error);
        throw error;
    }
}

// Update overview statistics
function updateOverviewStats(stats) {
    const statElements = {
        totalShops: document.getElementById('totalShops'),
        totalOffers: document.getElementById('totalOffers'),
        totalCategories: document.getElementById('totalCategories'),
        totalProducts: document.getElementById('totalProducts'),
        activeShops: document.getElementById('activeShops'),
        activeOffers: document.getElementById('activeOffers')
    };
    
    Object.keys(statElements).forEach(key => {
        if (statElements[key]) {
            statElements[key].textContent = stats[key] || 0;
        }
    });
}

// Get recent activities
async function getRecentActivities() {
    try {
        const activitiesSnapshot = await firebase.firestore().collection('activities')
            .orderBy('timestamp', 'desc')
            .limit(10)
            .get();
        
        const activities = [];
        activitiesSnapshot.forEach(doc => {
            activities.push({
                id: doc.id,
                ...doc.data(),
                timestamp: doc.data().timestamp.toDate()
            });
        });
        
        return activities;
        
    } catch (error) {
        console.error('Error getting recent activities:', error);
        return [];
    }
}

// Update recent activities
function updateRecentActivities(activities) {
    const activitiesContainer = document.getElementById('recentActivities');
    if (!activitiesContainer) return;
    
    if (activities.length === 0) {
        activitiesContainer.innerHTML = '<p class="no-activities">No recent activities.</p>';
        return;
    }
    
    activitiesContainer.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-type ${activity.type}">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-details">
                <div class="activity-title">${activity.title}</div>
                <div class="activity-description">${activity.description}</div>
                <div class="activity-time">${formatRelativeTime(activity.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

// Get activity icon
function getActivityIcon(type) {
    const icons = {
        login: 'sign-in-alt',
        logout: 'sign-out-alt',
        shop_created: 'store',
        shop_updated: 'edit',
        shop_deleted: 'trash',
        offer_created: 'tag',
        offer_updated: 'edit',
        offer_deleted: 'trash',
        category_created: 'folder',
        category_updated: 'edit',
        category_deleted: 'trash',
        product_created: 'box',
        product_updated: 'edit',
        product_deleted: 'trash',
        error: 'exclamation-triangle'
    };
    
    return icons[type] || 'circle';
}

// Format relative time
function formatRelativeTime(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
}

// Load shops data
async function loadShopsData() {
    try {
        const shopsResult = await firebaseUtils.getDocuments('shops', [], { field: 'name', direction: 'asc' });
        
        if (shopsResult.success) {
            dashboardData.shops = shopsResult.data;
            updateShopsTable();
        } else {
            throw new Error(shopsResult.error);
        }
        
    } catch (error) {
        console.error('Error loading shops data:', error);
        displayDashboardMessage('Error loading shops data', 'error');
    }
}

// Update shops table
function updateShopsTable() {
    const shopsTable = document.getElementById('shopsTableBody');
    if (!shopsTable) return;
    
    if (dashboardData.shops.length === 0) {
        shopsTable.innerHTML = '<tr><td colspan="6" class="no-data">No shops found.</td></tr>';
        return;
    }
    
    shopsTable.innerHTML = dashboardData.shops.map(shop => `
        <tr>
            <td>${shop.name}</td>
            <td>${shop.category}</td>
            <td>Floor ${shop.floor}</td>
            <td>${shop.contact || 'N/A'}</td>
            <td>
                <span class="status ${shop.isActive ? 'active' : 'inactive'}">
                    ${shop.isActive ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td>
                <button class="btn-small btn-primary" onclick="editShop('${shop.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-small btn-danger" onclick="deleteShop('${shop.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Load offers data
async function loadOffersData() {
    try {
        const offersResult = await firebaseUtils.getDocuments('offers', [], { field: 'createdAt', direction: 'desc' });
        
        if (offersResult.success) {
            dashboardData.offers = offersResult.data;
            updateOffersTable();
        } else {
            throw new Error(offersResult.error);
        }
        
    } catch (error) {
        console.error('Error loading offers data:', error);
        displayDashboardMessage('Error loading offers data', 'error');
    }
}

// Update offers table
function updateOffersTable() {
    const offersTable = document.getElementById('offersTableBody');
    if (!offersTable) return;
    
    if (dashboardData.offers.length === 0) {
        offersTable.innerHTML = '<tr><td colspan="6" class="no-data">No offers found.</td></tr>';
        return;
    }
    
    offersTable.innerHTML = dashboardData.offers.map(offer => `
        <tr>
            <td>${offer.title}</td>
            <td>${offer.shopName}</td>
            <td>${offer.discount}%</td>
            <td>${formatDate(offer.validUntil)}</td>
            <td>
                <span class="status ${offer.isActive ? 'active' : 'inactive'}">
                    ${offer.isActive ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td>
                <button class="btn-small btn-primary" onclick="editOffer('${offer.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-small btn-danger" onclick="deleteOffer('${offer.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Load categories data
async function loadCategoriesData() {
    try {
        const categoriesResult = await firebaseUtils.getDocuments('categories', [], { field: 'name', direction: 'asc' });
        
        if (categoriesResult.success) {
            dashboardData.categories = categoriesResult.data;
            updateCategoriesTable();
        } else {
            throw new Error(categoriesResult.error);
        }
        
    } catch (error) {
        console.error('Error loading categories data:', error);
        displayDashboardMessage('Error loading categories data', 'error');
    }
}

// Update categories table
function updateCategoriesTable() {
    const categoriesTable = document.getElementById('categoriesTableBody');
    if (!categoriesTable) return;
    
    if (dashboardData.categories.length === 0) {
        categoriesTable.innerHTML = '<tr><td colspan="4" class="no-data">No categories found.</td></tr>';
        return;
    }
    
    categoriesTable.innerHTML = dashboardData.categories.map(category => `
        <tr>
            <td>${category.name}</td>
            <td>${category.description || 'No description'}</td>
            <td>
                <span class="status ${category.isActive ? 'active' : 'inactive'}">
                    ${category.isActive ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td>
                <button class="btn-small btn-primary" onclick="editCategory('${category.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-small btn-danger" onclick="deleteCategory('${category.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Load products data
async function loadProductsData() {
    try {
        const productsResult = await firebaseUtils.getDocuments('products', [], { field: 'name', direction: 'asc' });
        
        if (productsResult.success) {
            dashboardData.products = productsResult.data;
            updateProductsTable();
        } else {
            throw new Error(productsResult.error);
        }
        
    } catch (error) {
        console.error('Error loading products data:', error);
        displayDashboardMessage('Error loading products data', 'error');
    }
}

// Update products table
function updateProductsTable() {
    const productsTable = document.getElementById('productsTableBody');
    if (!productsTable) return;
    
    if (dashboardData.products.length === 0) {
        productsTable.innerHTML = '<tr><td colspan="6" class="no-data">No products found.</td></tr>';
        return;
    }
    
    productsTable.innerHTML = dashboardData.products.map(product => `
        <tr>
            <td>${product.name}</td>
            <td>${product.shopName}</td>
            <td>${formatCurrency(product.price)}</td>
            <td>${product.category}</td>
            <td>
                <span class="status ${product.inStock ? 'active' : 'inactive'}">
                    ${product.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
            </td>
            <td>
                <button class="btn-small btn-primary" onclick="editProduct('${product.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-small btn-danger" onclick="deleteProduct('${product.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Setup modals
function setupModals() {
    // Add modal event listeners
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                modal.style.display = 'none';
                resetModalForms();
            });
        }
        
        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.style.display = 'none';
                resetModalForms();
            }
        });
    });
}

// Reset modal forms
function resetModalForms() {
    const forms = document.querySelectorAll('.modal form');
    forms.forEach(form => {
        form.reset();
    });
    currentEditingId = null;
}

// Setup form validation
function setupFormValidation() {
    const forms = document.querySelectorAll('.modal form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateForm(this)) {
                handleFormSubmission(this);
            }
        });
    });
}

// Validate form
function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.classList.add('error');
            isValid = false;
        } else {
            field.classList.remove('error');
        }
    });
    
    return isValid;
}

// Handle form submission
async function handleFormSubmission(form) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    try {
        let result;
        
        // Determine form type and handle accordingly
        if (form.id === 'shopForm') {
            result = await saveShop(data);
        } else if (form.id === 'offerForm') {
            result = await saveOffer(data);
        } else if (form.id === 'categoryForm') {
            result = await saveCategory(data);
        } else if (form.id === 'productForm') {
            result = await saveProduct(data);
        }
        
        if (result.success) {
            displayDashboardMessage(result.message, 'success');
            
            // Close modal
            form.closest('.modal').style.display = 'none';
            
            // Reload data
            await loadSectionData(currentSection);
            
            // Log activity
            if (typeof logActivity === 'function') {
                logActivity('form_submission', `Form submitted successfully: ${form.id}`);
            }
        } else {
            displayDashboardMessage(result.message, 'error');
        }
        
    } catch (error) {
        console.error('Form submission error:', error);
        displayDashboardMessage('Error submitting form', 'error');
        
        // Log error
        if (typeof logActivity === 'function') {
            logActivity('form_submission_error', `Form submission error: ${error.message}`);
        }
    }
}

// Save shop
async function saveShop(data) {
    try {
        const shopData = {
            name: data.name,
            category: data.category,
            floor: parseInt(data.floor),
            description: data.description,
            contact: data.contact,
            openingHours: data.openingHours,
            isActive: data.isActive === 'true',
            updatedAt: new Date()
        };
        
        if (currentEditingId) {
            // Update existing shop
            await firebaseUtils.updateDocument('shops', currentEditingId, shopData);
            return { success: true, message: 'Shop updated successfully' };
        } else {
            // Create new shop
            shopData.createdAt = new Date();
            await firebaseUtils.addDocument('shops', shopData);
            return { success: true, message: 'Shop created successfully' };
        }
        
    } catch (error) {
        console.error('Error saving shop:', error);
        return { success: false, message: 'Error saving shop' };
    }
}

// Save offer
async function saveOffer(data) {
    try {
        const offerData = {
            title: data.title,
            description: data.description,
            discount: parseInt(data.discount),
            shopId: data.shopId,
            shopName: data.shopName,
            validUntil: new Date(data.validUntil),
            isActive: data.isActive === 'true',
            updatedAt: new Date()
        };
        
        if (currentEditingId) {
            // Update existing offer
            await firebaseUtils.updateDocument('offers', currentEditingId, offerData);
            return { success: true, message: 'Offer updated successfully' };
        } else {
            // Create new offer
            offerData.createdAt = new Date();
            await firebaseUtils.addDocument('offers', offerData);
            return { success: true, message: 'Offer created successfully' };
        }
        
    } catch (error) {
        console.error('Error saving offer:', error);
        return { success: false, message: 'Error saving offer' };
    }
}

// Save category
async function saveCategory(data) {
    try {
        const categoryData = {
            name: data.name,
            description: data.description,
            isActive: data.isActive === 'true',
            updatedAt: new Date()
        };
        
        if (currentEditingId) {
            // Update existing category
            await firebaseUtils.updateDocument('categories', currentEditingId, categoryData);
            return { success: true, message: 'Category updated successfully' };
        } else {
            // Create new category
            categoryData.createdAt = new Date();
            await firebaseUtils.addDocument('categories', categoryData);
            return { success: true, message: 'Category created successfully' };
        }
        
    } catch (error) {
        console.error('Error saving category:', error);
        return { success: false, message: 'Error saving category' };
    }
}

// Setup data tables
function setupDataTables() {
    // Add search functionality to tables
    const searchInputs = document.querySelectorAll('.table-search');
    searchInputs.forEach(input => {
        input.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const tableId = this.getAttribute('data-table');
            filterTable(tableId, searchTerm);
        });
    });
}

// Filter table
function filterTable(tableId, searchTerm) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    const rows = table.querySelectorAll('tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// Setup dashboard event listeners
function setupDashboardEventListeners() {
    // Add button event listeners
    const addButtons = document.querySelectorAll('.add-btn');
    addButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modalId = this.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.style.display = 'block';
                currentEditingId = null;
            }
        });
    });
    
    // Refresh buttons
    const refreshButtons = document.querySelectorAll('.refresh-btn');
    refreshButtons.forEach(button => {
        button.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            loadSectionData(section);
            
            // Log refresh
            if (typeof logActivity === 'function') {
                logActivity('data_refresh', `Data refreshed for section: ${section}`);
            }
        });
    });
}

// Initialize charts
function initializeCharts() {
    // This would initialize Chart.js charts for analytics
    // For now, we'll create placeholder charts
    console.log('Charts would be initialized here');
}

// Load analytics data
async function loadAnalyticsData() {
    try {
        // Get analytics data
        const analyticsData = await getAnalyticsData();
        updateAnalyticsCharts(analyticsData);
        
    } catch (error) {
        console.error('Error loading analytics data:', error);
        displayDashboardMessage('Error loading analytics data', 'error');
    }
}

// Get analytics data
async function getAnalyticsData() {
    try {
        // This would get analytics data from Firebase
        // For now, return mock data
        return {
            shopVisits: [
                { date: '2024-01-01', visits: 120 },
                { date: '2024-01-02', visits: 150 },
                { date: '2024-01-03', visits: 180 },
                { date: '2024-01-04', visits: 140 },
                { date: '2024-01-05', visits: 200 }
            ],
            offerRedemptions: [
                { date: '2024-01-01', redemptions: 25 },
                { date: '2024-01-02', redemptions: 30 },
                { date: '2024-01-03', redemptions: 45 },
                { date: '2024-01-04', redemptions: 35 },
                { date: '2024-01-05', redemptions: 50 }
            ],
            categoryDistribution: [
                { category: 'Electronics', count: 25 },
                { category: 'Fashion', count: 30 },
                { category: 'Food', count: 20 },
                { category: 'Books', count: 15 },
                { category: 'Other', count: 10 }
            ]
        };
        
    } catch (error) {
        console.error('Error getting analytics data:', error);
        throw error;
    }
}

// Update analytics charts
function updateAnalyticsCharts(analyticsData) {
    // This would update Chart.js charts with analytics data
    console.log('Analytics charts updated with:', analyticsData);
}

// Display dashboard message
function displayDashboardMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `dashboard-message message-${type}`;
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

// Edit functions (placeholders)
function editShop(id) {
    currentEditingId = id;
    const shop = dashboardData.shops.find(s => s.id === id);
    if (shop) {
        // Populate form and show modal
        const modal = document.getElementById('shopModal');
        if (modal) {
            modal.style.display = 'block';
            // Populate form fields
            document.getElementById('shopName').value = shop.name;
            document.getElementById('shopCategory').value = shop.category;
            document.getElementById('shopFloor').value = shop.floor;
            document.getElementById('shopDescription').value = shop.description || '';
            document.getElementById('shopContact').value = shop.contact || '';
            document.getElementById('shopOpeningHours').value = shop.openingHours || '';
            document.getElementById('shopStatus').value = shop.isActive ? 'true' : 'false';
        }
    }
}

function editOffer(id) {
    currentEditingId = id;
    const offer = dashboardData.offers.find(o => o.id === id);
    if (offer) {
        // Populate form and show modal
        const modal = document.getElementById('offerModal');
        if (modal) {
            modal.style.display = 'block';
            // Populate form fields
            document.getElementById('offerTitle').value = offer.title;
            document.getElementById('offerDescription').value = offer.description;
            document.getElementById('offerDiscount').value = offer.discount;
            document.getElementById('offerShopId').value = offer.shopId;
            document.getElementById('offerShopName').value = offer.shopName;
            document.getElementById('offerValidUntil').value = offer.validUntil.split('T')[0];
            document.getElementById('offerStatus').value = offer.isActive ? 'true' : 'false';
        }
    }
}

function editCategory(id) {
    currentEditingId = id;
    const category = dashboardData.categories.find(c => c.id === id);
    if (category) {
        // Populate form and show modal
        const modal = document.getElementById('categoryModal');
        if (modal) {
            modal.style.display = 'block';
            // Populate form fields
            document.getElementById('categoryName').value = category.name;
            document.getElementById('categoryDescription').value = category.description || '';
            document.getElementById('categoryStatus').value = category.isActive ? 'true' : 'false';
        }
    }
}

function editProduct(id) {
    currentEditingId = id;
    const product = dashboardData.products.find(p => p.id === id);
    if (product) {
        // Populate form and show modal
        const modal = document.getElementById('productModal');
        if (modal) {
            modal.style.display = 'block';
            // Populate form fields
            document.getElementById('productName').value = product.name;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productShopId').value = product.shopId;
            document.getElementById('productShopName').value = product.shopName;
            document.getElementById('productStock').value = product.inStock ? 'true' : 'false';
        }
    }
}

// Delete functions (placeholders)
async function deleteShop(id) {
    if (confirm('Are you sure you want to delete this shop?')) {
        try {
            await firebaseUtils.deleteDocument('shops', id);
            displayDashboardMessage('Shop deleted successfully', 'success');
            await loadShopsData();
            
            // Log activity
            if (typeof logActivity === 'function') {
                logActivity('shop_deleted', `Shop deleted: ${id}`);
            }
            
        } catch (error) {
            console.error('Error deleting shop:', error);
            displayDashboardMessage('Error deleting shop', 'error');
        }
    }
}

async function deleteOffer(id) {
    if (confirm('Are you sure you want to delete this offer?')) {
        try {
            await firebaseUtils.deleteDocument('offers', id);
            displayDashboardMessage('Offer deleted successfully', 'success');
            await loadOffersData();
            
            // Log activity
            if (typeof logActivity === 'function') {
                logActivity('offer_deleted', `Offer deleted: ${id}`);
            }
            
        } catch (error) {
            console.error('Error deleting offer:', error);
            displayDashboardMessage('Error deleting offer', 'error');
        }
    }
}

async function deleteCategory(id) {
    if (confirm('Are you sure you want to delete this category?')) {
        try {
            await firebaseUtils.deleteDocument('categories', id);
            displayDashboardMessage('Category deleted successfully', 'success');
            await loadCategoriesData();
            
            // Log activity
            if (typeof logActivity === 'function') {
                logActivity('category_deleted', `Category deleted: ${id}`);
            }
            
        } catch (error) {
            console.error('Error deleting category:', error);
            displayDashboardMessage('Error deleting category', 'error');
        }
    }
}

async function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            await firebaseUtils.deleteDocument('products', id);
            displayDashboardMessage('Product deleted successfully', 'success');
            await loadProductsData();
            
            // Log activity
            if (typeof logActivity === 'function') {
                logActivity('product_deleted', `Product deleted: ${id}`);
            }
            
        } catch (error) {
            console.error('Error deleting product:', error);
            displayDashboardMessage('Error deleting product', 'error');
        }
    }
}

// Load dashboard data
async function loadDashboardData() {
    try {
        // Load overview data by default
        await loadOverviewData();
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        displayDashboardMessage('Error loading dashboard data', 'error');
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Modal functions
function showAddShopModal() {
    currentEditingId = null;
    document.getElementById('shopModalTitle').textContent = 'Add Shop';
    document.getElementById('shopForm').reset();
    document.getElementById('shopModal').style.display = 'block';
}

function closeShopModal() {
    document.getElementById('shopModal').style.display = 'none';
    document.getElementById('shopForm').reset();
    currentEditingId = null;
}

function showAddOfferModal() {
    currentEditingId = null;
    document.getElementById('offerModalTitle').textContent = 'Add Offer';
    document.getElementById('offerForm').reset();
    document.getElementById('offerModal').style.display = 'block';
}

function closeOfferModal() {
    document.getElementById('offerModal').style.display = 'none';
    document.getElementById('offerForm').reset();
    currentEditingId = null;
}

function showAddCategoryModal() {
    currentEditingId = null;
    document.getElementById('categoryModalTitle').textContent = 'Add Category';
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryModal').style.display = 'block';
}

function closeCategoryModal() {
    document.getElementById('categoryModal').style.display = 'none';
    document.getElementById('categoryForm').reset();
    currentEditingId = null;
}

function showAddProductModal() {
    currentEditingId = null;
    document.getElementById('productModalTitle').textContent = 'Add Product';
    document.getElementById('productForm').reset();
    document.getElementById('productModal').style.display = 'block';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
    document.getElementById('productForm').reset();
    currentEditingId = null;
}

// Export functions for global use
window.editShop = editShop;
window.editOffer = editOffer;
window.editCategory = editCategory;
window.editProduct = editProduct;
window.deleteShop = deleteShop;
window.deleteOffer = deleteOffer;
window.deleteCategory = deleteCategory;
window.deleteProduct = deleteProduct;
window.showAddShopModal = showAddShopModal;
window.closeShopModal = closeShopModal;
window.showAddOfferModal = showAddOfferModal;
window.closeOfferModal = closeOfferModal;
window.showAddCategoryModal = showAddCategoryModal;
window.closeCategoryModal = closeCategoryModal;
window.showAddProductModal = showAddProductModal;
window.closeProductModal = closeProductModal;

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin dashboard DOM loaded, initializing...');
    initializeDashboardComponents();
});