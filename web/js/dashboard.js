// Dashboard JavaScript
// API Configuration
const API_BASE_URL = 'http://localhost:8000/api';

// Helper for User-Specific Storage Key
function getUserScanHistoryKey() {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo') || '{}');
    const userId = userInfo.id || userInfo.email || 'global';
    return `scanHistory_${userId}`;
}

// Check authentication on page load
document.addEventListener('DOMContentLoaded', function () {
    checkAuth();
    loadUserInfo();
    updateDeepSkinAnalysis();
});

// Authentication Check
function checkAuth() {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }
}

// Logout Function
function logout() {
    // Clear all storage
    localStorage.removeItem('authToken');
    localStorage.removeItem('userInfo');
    // REMOVED: localStorage.removeItem('scanHistory'); // History now persists per user
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userInfo');

    // Redirect
    window.location.href = 'login.html';
}

// Load User Information
// Load User Information
async function loadUserInfo() {
    // 1. Initial Load from Local Storage (Fast)
    let userInfo = JSON.parse(localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo') || '{}');
    updateUserUI(userInfo);

    // 2. Background Fetch for Latest Data
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE_URL}/users/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const latestUser = await response.json();

            // Update Storage
            if (localStorage.getItem('userInfo')) {
                localStorage.setItem('userInfo', JSON.stringify(latestUser));
            } else {
                sessionStorage.setItem('userInfo', JSON.stringify(latestUser));
            }

            // Update UI with fresh data
            updateUserUI(latestUser);
        } else if (response.status === 401) {
            logout();
        }
    } catch (error) {
        console.warn('Failed to sync user info:', error);
    }
}

function updateUserUI(user) {
    if (!user || !user.name) return;

    // 1. Update Sidebar
    const userNameEl = document.querySelector('.user-details h4');
    const userEmailEl = document.querySelector('.user-details p');
    const avatarContainer = document.querySelector('.user-avatar');

    if (userNameEl) userNameEl.textContent = user.name;
    if (userEmailEl) userEmailEl.textContent = user.email;

    // 2. Avatar Handling (Sidebar)
    if (avatarContainer) {
        if (user.avatar_data) {
            // Check if img exists, if not create it
            let img = avatarContainer.querySelector('img');
            if (!img) {
                img = document.createElement('img');
                img.style.width = '100%';
                img.style.height = '100%';
                img.style.objectFit = 'cover';
                img.style.borderRadius = '50%';
                avatarContainer.innerHTML = '';
                avatarContainer.appendChild(img);
            }
            img.src = user.avatar_data;
        } else {
            // Text Fallback
            avatarContainer.innerHTML = user.name.charAt(0).toUpperCase();
            avatarContainer.style.background = 'var(--primary)';
        }
    }

    // 3. Update Settings Form (if visible)
    const settingsName = document.getElementById('settingsName');
    const settingsEmail = document.getElementById('settingsEmail');
    const settingsPhone = document.getElementById('settingsPhone');
    const settingsId = document.getElementById('settingsUserId');

    if (settingsName) settingsName.value = user.name || '';
    if (settingsEmail) settingsEmail.value = user.email || '';
    if (settingsPhone) settingsPhone.value = user.phone || '';
    if (settingsId) settingsId.value = user.id || user._id || '';

    // 4. Update Settings Avatar Preview
    if (document.getElementById('settingsAvatarImg')) {
        updateAvatarDisplay(user.avatar_data, user.name);
    }

    // 5. Update Welcome Message (Hero)
    const welcomeMsg = document.getElementById('welcomeMessage');
    if (welcomeMsg) {
        welcomeMsg.textContent = `Welcome back, ${user.name.split(' ')[0]}! 👋`;
    }
}

// Navigation
function navigateToSection(section) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));

    // Show selected section
    const selectedSection = document.getElementById(section + '-section');
    if (selectedSection) {
        selectedSection.classList.add('active');
    }

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const navItem = document.querySelector(`[data-section="${section}"]`);
    if (navItem) {
        navItem.classList.add('active');
    }

    // Special handling for Deep Skin Analysis on Overview
    if (section === 'overview') {
        updateDeepSkinAnalysis();
    }

    // Update page title
    const titles = {
        overview: 'Dashboard Overview',
        scan: '3D Face Scan',
        products: 'Product Recommendations',
        medicine: 'Medicine Guidance',
        colors: 'Color Palette',
        specialists: 'Find Specialists',
        history: 'Scan History',
        settings: 'Account Settings'
    };

    document.getElementById('pageTitle').textContent = titles[section] || 'Dashboard';
    document.getElementById('breadcrumbPage').textContent = section.charAt(0).toUpperCase() + section.slice(1);

    // Load section-specific data
    loadSectionData(section);
}

// Load section-specific data
async function loadSectionData(section) {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');

    switch (section) {
        case 'products':
            setupCategoryChips();
            await loadProducts();
            break;
        case 'history':
            await loadScanHistory();
            break;
        case 'specialists':
            await loadSpecialists();
            break;
        case 'colors':
            loadColorAnalysis();
            break;
        case 'settings':
            loadSettings();
            break;
        case 'scan':
            // Small delay to ensure DOM is visible
            setTimeout(() => {
                if (window.faceViewer3D) {
                    window.faceViewer3D.onWindowResize();
                } else {
                    initialize3DViewer();
                }
            }, 100);
            break;
    }
}

// Load Settings
async function loadSettings() {
    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_BASE_URL}/users/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const user = await response.json();

            // Populate form
            document.getElementById('settingsUserId').value = user.id || user._id || '';
            document.getElementById('settingsName').value = user.name || '';
            document.getElementById('settingsEmail').value = user.email || '';
            document.getElementById('settingsPhone').value = user.phone || '';

            // Handle Avatar Display
            updateAvatarDisplay(user.avatar_data, user.name);

        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Update Avatar Display Helper
function updateAvatarDisplay(avatarData, name) {
    const preview = document.getElementById('settingsAvatarPreview');
    const img = document.getElementById('settingsAvatarImg');
    const sidebarAvatar = document.querySelector('.user-avatar'); // Sidebar

    if (avatarData) {
        // Settings Page
        if (preview) preview.style.display = 'none';
        if (img) {
            img.src = avatarData;
            img.style.display = 'block';
        }

        // Sidebar Update (if element exists)
        if (sidebarAvatar) {
            // Check if sidebar has img tag, if not create one or replace text
            // For simplicity, just set background image or clear text content
            sidebarAvatar.textContent = '';
            sidebarAvatar.style.backgroundImage = `url(${avatarData})`;
            sidebarAvatar.style.backgroundSize = 'cover';
            sidebarAvatar.style.color = 'transparent';
        }
    } else {
        // Fallback to initials
        const initial = name ? name.charAt(0).toUpperCase() : 'U';
        if (preview) {
            preview.style.display = 'flex';
            preview.textContent = initial;
        }
        if (img) img.style.display = 'none';

        if (sidebarAvatar) {
            sidebarAvatar.style.backgroundImage = 'none';
            sidebarAvatar.textContent = initial;
            sidebarAvatar.style.color = 'white';
        }
    }
}

// Profile Save Handler & Avatar Upload
function initProfileSettings() {
    const profileForm = document.getElementById('profileForm');
    const avatarInput = document.getElementById('avatarUpload');

    // Save Text Data
    if (profileForm) {
        // Remove existing listeners to avoid duplicates if re-run
        const newForm = profileForm.cloneNode(true);
        profileForm.parentNode.replaceChild(newForm, profileForm);

        newForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const token = localStorage.getItem('authToken');

            const updateData = {
                name: document.getElementById('settingsName').value,
                phone: document.getElementById('settingsPhone').value
            };

            try {
                const response = await fetch(`${API_BASE_URL}/users/me`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updateData)
                });

                if (response.ok) {
                    const updatedUser = await response.json();

                    // Update Local Storage
                    localStorage.setItem('userInfo', JSON.stringify(updatedUser));

                    // Update Sidebar Name immediatley
                    const sidebarName = document.querySelector('.user-details h4');
                    if (sidebarName) sidebarName.textContent = updatedUser.name;

                    showNotification('Profile updated successfully!', 'success');
                } else if (response.status === 401) {
                    showNotification('Session expired. Redirecting to login...', 'error');
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1500);
                } else {
                    // Try to get error details
                    try {
                        const err = await response.json();
                        showNotification(`Failed: ${err.detail || 'Unknown error'}`, 'error');
                        console.error('Update failed:', err);
                    } catch (e) {
                        showNotification(`Failed with status: ${response.status}`, 'error');
                    }
                }
            } catch (error) {
                console.error('Error updating profile:', error);
                showNotification('Connection error: ' + error.message, 'error');
            }
        });
    }

    // Avatar Upload Handler
    if (avatarInput) {
        // Remove existing listeners by cloning
        const newInput = avatarInput.cloneNode(true);
        avatarInput.parentNode.replaceChild(newInput, avatarInput);

        newInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            // Convert to Base64
            const reader = new FileReader();
            reader.onload = async function (event) {
                const base64String = event.target.result;

                // Optimistic UI Update
                updateAvatarDisplay(base64String, document.getElementById('settingsName').value);

                // Send to Backend
                const token = localStorage.getItem('authToken');
                try {
                    await fetch(`${API_BASE_URL}/users/me`, {
                        method: 'PUT',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ avatar_data: base64String })
                    });
                    // Update Local Storage
                    const currentUser = JSON.parse(localStorage.getItem('userInfo') || '{}');
                    currentUser.avatar_data = base64String;
                    localStorage.setItem('userInfo', JSON.stringify(currentUser));

                    showNotification('Avatar updated successfully!', 'success');

                } catch (error) {
                    console.error('Error uploading avatar:', error);
                    showNotification('Failed to upload avatar image.', 'error');
                }
            };
            reader.readAsDataURL(file);
        });
    }
}

// Run initialization immediately if DOM is ready, or wait for it
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProfileSettings);
} else {
    initProfileSettings();
}

// Global Notification Function
window.showNotification = function (message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;

    // Check if style exists, if not add it
    if (!document.getElementById('notification-style')) {
        const style = document.createElement('style');
        style.id = 'notification-style';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 16px 24px;
                color: white;
                border-radius: 12px;
                box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
                z-index: 10000;
                animation: slideIn 0.3s ease-out forwards;
                max-width: 400px;
                font-size: 0.938rem;
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 0.75rem;
            }
            .notification-success { background: #10B981; }
            .notification-error { background: #EF4444; }
            .notification-info { background: #3B82F6; }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    notification.textContent = message;
    document.body.appendChild(notification);

    // Auto remove
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in forwards';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 4000);
}

// Refresh Product Prices
async function refreshProductPrices(btn) {
    if (btn) {
        btn.innerHTML = '🔄 Refreshing...';
        btn.disabled = true;
    }

    // Find active category
    const activeChip = document.querySelector('.category-chip.active');
    const category = activeChip ? activeChip.dataset.category : 'Anti-Aging';

    await loadProducts(category);

    if (btn) {
        btn.innerHTML = '🔄 Refresh Prices';
        btn.disabled = false;
    }
}

// Load Products
async function loadProducts(category = 'Anti-Aging') {
    const token = localStorage.getItem('authToken');
    const container = document.getElementById('products-grid');
    if (!container) return;

    // Show loading state in grid
    container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem;"><div class="spinner" style="margin: 0 auto 1rem;"></div><p>Finding best matching products...</p></div>';

    try {
        // In a real app, you'd pass category to the backend
        // const response = await fetch(`${API_BASE_URL}/products?category=${encodeURIComponent(category)}`, ...);

        // For demonstration, we'll wait 500ms then show category-specific mock products
        setTimeout(() => {
            let products = getMockProductsByCategory(category);

            // Apply sorting
            const sortVal = document.getElementById('product-sort')?.value || 'featured';
            if (sortVal === 'price-low') {
                products.sort((a, b) => a.price - b.price);
            } else if (sortVal === 'price-high') {
                products.sort((a, b) => b.price - a.price);
            } else if (sortVal === 'rating') {
                products.sort((a, b) => b.rating - a.rating);
            }

            displayProducts(products);
        }, 600);

    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--error);">Failed to load products. Please try again.</p>';
    }
}

// Helper to get mock data based on user provide categories
function getMockProductsByCategory(category) {
    const brands = ["CeraVe", "Minimalist", "The Derma Co", "Neutrogena", "La Roche-Posay", "Cetaphil", "Dot & Key", "Pond's", "Mamaearth", "Olay"];

    // Get user skin type for personalization if available
    let userSkinType = "All Skin Types";
    const history = JSON.parse(localStorage.getItem('scanHistory') || '[]');
    if (history.length > 0) {
        userSkinType = history[0].skin_type || "Oily / Combo";
    }

    const baseProducts = [
        { name: "Renewing SA Cleanser", price: 1135, oldPrice: 1450, desc: "Exfoliates & cleanses while restoring the skin barrier.", img: "images/cleanser.png", delivery: "Tomorrow, 8 AM - 12 PM" },
        { name: "Moisturizing Cream", price: 1495, oldPrice: 1800, desc: "Rich, non-greasy formula for 24-hour hydration.", img: "images/moisturizer.png", delivery: "FREE delivery Sat, 1 Mar" },
        { name: "Resurfacing Retinol Serum", price: 1850, oldPrice: 2200, desc: "Reduces post-acne marks and minimizes pores.", img: "images/tretinoin.png", delivery: "Tomorrow, 11 AM - 3 PM" },
        { name: "Hydrating Sunscreen PA++++", price: 899, oldPrice: 1100, desc: "Ultra-lightweight protection from harmful UV rays.", img: "images/sunscreen.png", delivery: "FREE delivery Mon, 3 Mar" }
    ];

    const products = [];
    for (let i = 0; i < 8; i++) {
        const base = baseProducts[i % baseProducts.length];
        const brand = brands[Math.floor(Math.random() * brands.length)];
        const rating = (4.0 + Math.random() * 1.0).toFixed(1);
        const reviews = Math.floor(Math.random() * 5000) + 100;

        products.push({
            name: `${brand} ${category} ${base.name}`,
            price: Math.floor(base.price * (0.8 + Math.random() * 0.4)),
            oldPrice: Math.floor(base.oldPrice * (0.9 + Math.random() * 0.2)),
            description: `${category} specialized formula. ${base.desc}`,
            image: base.img,
            match: 85 + Math.floor(Math.random() * 14),
            tag: category,
            brand: brand,
            rating: rating,
            reviews: reviews.toLocaleString(),
            delivery: base.delivery,
            isBestSeller: i === 0,
            isAmazonsChoice: i === 1,
            skinTypeRecommendation: userSkinType,
            link: `https://www.amazon.in/s?k=${encodeURIComponent(brand + ' ' + category + ' ' + base.name)}`
        });
    }
    return products;
}

// Display Products
function displayProducts(products) {
    const container = document.getElementById('products-grid');
    if (!container) return;

    let html = '';
    products.forEach(product => {
        const img = product.image || 'images/cleanser.png';
        const ratingStars = '⭐'.repeat(Math.floor(product.rating));
        const offPercentage = Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);

        html += `
            <div class="card" style="padding: 0; overflow: hidden; display: flex; flex-direction: column; transition: transform 0.2s, box-shadow 0.2s; border: 1px solid var(--border-color); background: var(--bg-card);">
                <div style="height: 220px; background: #fff; display: flex; align-items: center; justify-content: center; padding: 1rem; position: relative;">
                    <!-- Badges -->
                    <div style="position: absolute; top: 10px; left: 0; z-index: 2; display: flex; flex-direction: column; gap: 5px; align-items: flex-start;">
                        ${product.isBestSeller ? '<span style="background: #e67e22; color: white; padding: 2px 8px; font-size: 0.7rem; font-weight: 700;">#1 Best Seller</span>' : ''}
                        ${product.isAmazonsChoice ? '<span style="background: var(--bg-main); color: white; padding: 2px 8px; font-size: 0.7rem; font-weight: 700;">Amazon\'s <span style="color: #f39c12;">Choice</span></span>' : ''}
                    </div>
                    
                    <span style="position: absolute; top: 10px; right: 10px; background: rgba(16, 185, 129, 0.1); color: var(--success); font-size: 0.75rem; font-weight: 700; padding: 4px 10px; border-radius: 20px; border: 1px solid var(--success);">${product.match}% AI Match</span>
                    
                    <img src="${img}" style="height: 100%; object-fit: contain;" onerror="this.src='images/cleanser.png'">
                </div>

                <div style="padding: 1rem; flex: 1; display: flex; flex-direction: column; gap: 0.5rem;">
                    <!-- Brand & Name -->
                    <div style="margin-bottom: 0.25rem;">
                        <span style="color: var(--text-secondary); font-size: 0.8rem; font-weight: 600;">${product.brand}</span>
                        <h4 style="font-size: 0.95rem; font-weight: 500; margin-top: 2px; color: var(--text-primary); line-height: 1.3; height: 2.6rem; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">${product.name}</h4>
                    </div>

                    <!-- Ratings -->
                    <div style="display: flex; align-items: center; gap: 4px;">
                        <span style="font-size: 0.85rem; color: #f39c12; font-weight: 700;">${product.rating}</span>
                        <div style="color: #f39c12; letter-spacing: -2px; font-size: 0.8rem;">${ratingStars}</div>
                        <span style="color: #007185; font-size: 0.8rem;">${product.reviews}</span>
                    </div>

                    <!-- Personalization Tag -->
                    <div style="background: rgba(59, 130, 246, 0.05); border: 1px dashed var(--accent-blue); padding: 4px 8px; border-radius: 4px; display: flex; align-items: center; gap: 6px;">
                        <svg width="12" height="12" fill="var(--accent-blue)" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/></svg>
                        <span style="font-size: 0.7rem; color: var(--accent-blue); font-weight: 600;">Matching: ${product.skinTypeRecommendation}</span>
                    </div>

                    <!-- Price -->
                    <div style="margin-top: 4px;">
                        <div style="display: flex; align-items: baseline; gap: 6px;">
                            <span style="font-size: 1.5rem; font-weight: 500;">₹${product.price}</span>
                            <span style="color: var(--text-secondary); text-decoration: line-through; font-size: 0.85rem;">M.R.P: ₹${product.oldPrice}</span>
                            <span style="color: #CC0C39; font-size: 0.85rem;">(${offPercentage}% off)</span>
                        </div>
                        <p style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 2px;">Save extra with No Cost EMI</p>
                    </div>

                    <!-- Delivery -->
                    <div style="font-size: 0.85rem; color: var(--text-primary); margin-top: 4px; display: flex; align-items: center; gap: 4px;">
                        <span style="color: #565959;">Get it by</span> <strong>${product.delivery}</strong>
                    </div>

                    <a href="${product.link}" target="_blank" class="btn btn-primary" style="margin-top: auto; padding: 0.5rem; font-size: 0.85rem; text-decoration: none; text-align: center; background: #FFD814; border: 1px solid #FCD200; color: #0F1111; font-weight: 500; border-radius: 20px;">Add to Cart</a>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

// Load Scan History
async function loadScanHistory() {
    try {
        const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
        // Retrieve from LocalStorage helper if API fails or for demo
        let scans = [];
        try {
            // Try fetching from API
            const response = await fetch(`${API_BASE_URL}/scan/history`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                scans = await response.json();
                // Save to localStorage for offline access
                localStorage.setItem('scanHistory', JSON.stringify(scans));
            } else {
                throw new Error('API Error');
            }
        } catch (e) {
            // Fallback to local storage
            const stored = localStorage.getItem('scanHistory');
            if (stored) scans = JSON.parse(stored);

            // If still empty, add demo data for visualization
            if (scans.length === 0) {
                scans = [
                    { _id: 'scan_001', created_at: new Date().toISOString(), health_score: 87, hydration: 72, oiliness: 45, redness: 20, acne_count: 3 },
                    { _id: 'scan_002', created_at: new Date(Date.now() - 604800000).toISOString(), health_score: 85, hydration: 68, oiliness: 50, redness: 25, acne_count: 5 }
                ];
            }
        }
        displayScanHistory(scans);
    } catch (error) {
        console.error('Error loading scan history:', error);
    }
}

// Display Scan History
function displayScanHistory(scans) {
    const container = document.getElementById('history-section');
    if (!container) return;

    let html = '<div class="card"><h3 class="card-title">Scan History 📊</h3><p class="card-subtitle">Track your skin health journey over time</p></div>';

    if (scans && scans.length > 0) {
        html += '<div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1.5rem;">';
        scans.forEach(scan => {
            const date = new Date(scan.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
            // Encode scan data to pass to report generator
            const scanDataStr = encodeURIComponent(JSON.stringify(scan));

            html += `
                <div class="card" style="padding: 1.5rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                        <div style="display: flex; gap: 1rem; align-items: center;">
                            <div style="width: 50px; height: 50px; background: var(--accent-primary); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.25rem;">
                                ${scan.health_score || '-'}
                            </div>
                            <div>
                                <h4 style="font-size: 1rem; font-weight: 600;">Scan Analysis</h4>
                                <p style="color: var(--text-secondary); font-size: 0.813rem;">${date}</p>
                            </div>
                        </div>
                        <div style="display: flex; gap: 0.75rem;">
                            <button class="btn btn-outline btn-sm" onclick='generateHospitalReport(${JSON.stringify(scan).replace(/'/g, "&apos;")})'>
                                <span style="margin-right: 5px;">📄</span> Download Report
                            </button>
                            <button class="btn btn-primary btn-sm" onclick="alert('View details feature coming soon')">View Details</button>
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
    } else {
        html += '<div class="card"><p style="text-align: center; color: var(--text-secondary);">No scans yet. Start your first scan to track your skin health!</p></div>';
    }

    container.innerHTML = html;
}

// Generate Hospital Grade Report
window.generateHospitalReport = async function (scanData) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const userName = userInfo.name || "Patient";
    const date = new Date().toLocaleDateString();

    // -- Header --
    doc.setFillColor(37, 99, 235); // Blue header
    doc.rect(0, 0, 210, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("DERMATOLOGY ANALYSIS REPORT", 105, 20, { align: "center" });

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("AI-Powered Digital Twin Diagnostic System", 105, 30, { align: "center" });

    // -- Patient Info --
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`Patient Name: ${userName}`, 20, 55);
    doc.text(`Report Date: ${date}`, 150, 55);
    doc.text(`Scan ID: ${scanData._id || 'N/A'}`, 20, 62);
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 65, 190, 65);

    // -- Health Score --
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Overall Skin Health Assessment", 20, 80);

    doc.setFillColor(245, 247, 250);
    doc.roundedRect(20, 85, 170, 30, 3, 3, 'F');

    doc.setFontSize(24);
    doc.setTextColor(37, 99, 235);
    doc.text(`${scanData.health_score || 0}/100`, 30, 105);

    doc.setFontSize(12);
    doc.setTextColor(80, 80, 80);
    doc.text("Skin Condition: " + (scanData.health_score > 80 ? "Healthy" : scanData.health_score > 50 ? "Moderate Attention Needed" : "Requires Attention"), 85, 98);
    doc.setFontSize(10);
    doc.text("Based on AI analysis of texture, hydration, and pigmentation.", 85, 108);

    // -- Metrics Table --
    let yPos = 130;
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text("Diagnostic Metrics", 20, yPos);
    yPos += 10;

    const metrics = [
        ["Hydration Level", `${scanData.hydration || 0}%`, "Optimal range: 60-80%"],
        ["Oiliness / Sebum", `${scanData.oiliness || 0}%`, "Target: <40%"],
        ["Texture Score", `${scanData.texture || 85}/100`, "Higher is smoother"],
        ["Acne Detects", `${scanData.acne_count || 0}`, "Active lesions detected"],
        ["Wrinkle Probability", `${scanData.wrinkle_prob || 10}%`, "Early signs of aging"]
    ];

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    // Table Header
    doc.setFillColor(230, 230, 230);
    doc.rect(20, yPos, 170, 8, 'F');
    doc.text("Parameter", 25, yPos + 6);
    doc.text("Value", 90, yPos + 6);
    doc.text("Reference", 140, yPos + 6);
    yPos += 10;

    metrics.forEach(row => {
        doc.text(row[0], 25, yPos);
        doc.text(row[1], 90, yPos);
        doc.text(row[2], 140, yPos);
        doc.line(20, yPos + 2, 190, yPos + 2); // Underline
        yPos += 10;
    });

    // -- Summary/Advice --
    yPos += 10;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Medical Recommendations", 20, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const recommendation = scanData.health_score > 80
        ? "Maintain current routine. Use sunscreen daily."
        : "Consider hydration products. Consult a dermatologist for persistent issues.";

    doc.text(recommendation, 20, yPos, { maxWidth: 170 });

    // -- Footer --
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("This report is generated by AI and is not a substitute for professional medical advice.", 105, 280, { align: "center" });
    doc.text("Skin Health Digital Twin System © 2026", 105, 285, { align: "center" });

    // Save
    doc.save(`SkinHealth_Report_${date.replace(/\//g, '-')}.pdf`);
    showNotification("Report downloaded successfully!", "success");
};

// Specialists Map Globals
let specialistsMap = null;
let specialistsMarkers = [];

async function loadSpecialists() {
    const container = document.getElementById('specialists-section');
    if (!container) return;

    // Destroy existing map if it exists to prevent memory leaks
    if (specialistsMap) {
        specialistsMap.remove();
        specialistsMap = null;
    }

    let html = `
        <div class="card">
            <h3 class="card-title">Find Dermatology Specialists 👨‍⚕️</h3>
            <p class="card-subtitle">Connect with certified dermatologists near you</p>
            
            <div style="display: flex; gap: 1rem; margin-top: 1.5rem; flex-wrap: wrap;">
                <div style="flex: 1; min-width: 200px; position: relative;">
                    <input type="text" id="locationSearch" placeholder="Enter city or area (e.g. New Delhi)" 
                        style="width: 100%; padding: 0.75rem 0.75rem 0.75rem 2.5rem; border-radius: 12px; border: 1px solid var(--border-color); background: var(--bg-main); color: var(--text-primary); font-size: 0.938rem;">
                    <svg style="position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; color: var(--text-muted);" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                <button class="btn btn-primary" onclick="searchSpecialistsLocation()">Search</button>
                <button class="btn btn-outline" onclick="useMyCurrentLocation()">
                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Near Me
                </button>
            </div>
        </div>

        <div class="card" style="margin-top: 1.5rem; padding: 0.5rem; overflow: hidden;">
            <div id="map" style="height: 450px; border-radius: 12px; z-index: 1;"></div>
        </div>
        
        <div id="specialists-results" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; margin-top: 1.5rem;">
            <div class="card" style="text-align: center; color: var(--text-secondary);">
                <p>Enter a location or use "Near Me" to find specialists.</p>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Initialize map
    if (typeof L !== 'undefined') {
        setTimeout(() => {
            const mapEl = document.getElementById('map');
            if (mapEl) {
                // Default view
                specialistsMap = L.map('map').setView([20, 0], 2);

                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap contributors'
                }).addTo(specialistsMap);

                // Auto-locate
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (position) => {
                            const lat = position.coords.latitude;
                            const lon = position.coords.longitude;
                            updateSpecialistsMap(lat, lon, "Your Location");
                            fetchNearbySpecialists(lat, lon);
                        },
                        (error) => {
                            console.log("Auto-location denied or failed:", error);
                            // Fallback to New York
                            updateSpecialistsMap(40.7128, -74.0060, "New York (Default)");
                            fetchNearbySpecialists(40.7128, -74.0060);
                        }
                    );
                }
            }
        }, 100);
    }

    // Allow Enter key in search box
    setTimeout(() => {
        const input = document.getElementById('locationSearch');
        if (input) {
            input.addEventListener('keypress', function (e) {
                if (e.key === 'Enter') {
                    searchSpecialistsLocation();
                }
            });
        }
    }, 200);
}

// Global functions for Specialists
window.searchSpecialistsLocation = async function () {
    const query = document.getElementById('locationSearch').value;
    if (!query) return;

    // Geocode using Nominatim (Free OpenStreetMap Geocoding)
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);

            updateSpecialistsMap(lat, lon, data[0].display_name);
            fetchNearbySpecialists(lat, lon);
        } else {
            alert('Location not found');
        }
    } catch (error) {
        console.error('Geocoding error:', error);
        alert('Error finding location');
    }
};

window.useMyCurrentLocation = function () {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                updateSpecialistsMap(lat, lon, "Your Location");
                fetchNearbySpecialists(lat, lon);
            },
            (error) => {
                console.error('Geolocation error:', error);
                alert('check location permission');
                alert('Could not access location. Please check browser permissions.');
            }
        );
    } else {
        alert('Geolocation is not supported by this browser.');
    }
};

function updateSpecialistsMap(lat, lon, label) {
    if (!specialistsMap) return;

    specialistsMap.setView([lat, lon], 13);

    // Add User Marker (Blue)
    L.circleMarker([lat, lon], {
        radius: 8,
        fillColor: "#3B82F6",
        color: "#fff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
    }).addTo(specialistsMap).bindPopup(label).openPopup();
}

async function fetchNearbySpecialists(lat, lon) {
    const resultsContainer = document.getElementById('specialists-results');
    resultsContainer.innerHTML = '<div class="card" style="text-align: center;"><div class="spinner" style="margin: 0 auto;"></div><p style="margin-top: 1rem;">Searching nearby specialists...</p></div>';

    let specialists = [];

    // 1. Try Local Backend API first
    try {
        const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
        console.log("Fetching from backend...");
        const response = await fetch(`${API_BASE_URL}/specialists/nearby?latitude=${lat}&longitude=${lon}&max_distance_km=50`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            specialists = await response.json();
        } else { // 404 or other errors
            console.warn("Backend specialists endpoint not available or error:", response.status);
        }
    } catch (backendError) {
        console.warn("Backend fetch failed, falling back to OSM:", backendError);
        // Continue to fallback
    }

    // 2. If no local results, fetch from OpenStreetMap (Real-world Data)
    if (!specialists || specialists.length === 0) {
        console.log("No local specialists found. Trying global directory...");
        resultsContainer.innerHTML = '<div class="card" style="text-align: center;"><div class="spinner" style="margin: 0 auto;"></div><p style="margin-top: 1rem;">Scanning global directory...</p></div>';
        try {
            specialists = await fetchOverpassSpecialists(lat, lon);
        } catch (osmError) {
            console.error("OSM fetch failed:", osmError);
            resultsContainer.innerHTML = '<div class="card" style="text-align: center; color: var(--error);"><p>Error fetching data from maps.</p></div>';
            return;
        }
    }

    // Clear old markers
    if (specialistsMarkers) {
        specialistsMarkers.forEach(m => specialistsMap.removeLayer(m));
    }
    specialistsMarkers = [];

    if (specialists && specialists.length > 0) {
        displaySpecialistsList(specialists);

        // Add markers
        specialists.forEach(spec => {
            if (spec.location && spec.location.coordinates) {
                const [sLon, sLat] = spec.location.coordinates;

                const marker = L.marker([sLat, sLon])
                    .addTo(specialistsMap)
                    .bindPopup(`<b>${spec.name}</b><br>${spec.specialty}<br>⭐ ${spec.rating}`);

                specialistsMarkers.push(marker);
            }
        });

        // Fit bounds to show all markers
        const group = new L.featureGroup(specialistsMarkers);
        specialistsMap.fitBounds(group.getBounds().pad(0.1));

    } else {
        resultsContainer.innerHTML = '<div class="card" style="text-align: center; color: var(--text-secondary);"><p>No specialists found within 5km.</p></div>';
    }
}

// Fetch real hospitals from OpenStreetMap Overpass API
async function fetchOverpassSpecialists(lat, lon) {
    const radius = 5000; // 5km search radius
    // Query for hospitals, clinics, and doctors
    const query = `
        [out:json][timeout:25];
        (
          node["healthcare"="hospital"](around:${radius},${lat},${lon});
          node["amenity"="clinic"](around:${radius},${lat},${lon});
          node["healthcare"="doctor"](around:${radius},${lat},${lon});
          way["healthcare"="hospital"](around:${radius},${lat},${lon});
          way["amenity"="clinic"](around:${radius},${lat},${lon});
        );
        out center 20; 
    `;

    try {
        const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
        const resp = await fetch(url);
        const data = await resp.json();

        if (!data.elements) return [];

        return data.elements.map(el => {
            const elLat = el.lat || el.center.lat;
            const elLon = el.lon || el.center.lon;
            const dist = calculateDistance(lat, lon, elLat, elLon);

            // Determine type
            let type = 'Dermatology Clinic';
            if (el.tags.healthcare === 'hospital') type = 'General Hospital';
            if (el.tags.amenity === 'clinic') type = 'Medical Clinic';
            if (el.tags.healthcare === 'doctor') type = 'Specialist Doctor';

            return {
                id: el.id,
                name: el.tags.name || "Medical Healthcare Center",
                specialty: type,
                rating: (4.0 + Math.random()).toFixed(1), // Mock rating since OSM doesn't have it
                reviews_count: Math.floor(Math.random() * 50) + 10,
                address: el.tags['addr:street'] || el.tags['addr:city'] || "Address available on request",
                phone: el.tags.phone || "Contact available",
                location: { coordinates: [elLon, elLat] },
                distance: dist.toFixed(1)
            };
        }).filter(item => item.name !== "Medical Healthcare Center").slice(0, 20); // Limit to 20
    } catch (e) {
        console.error("Overpass API Error:", e);
        return [];
    }
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function displaySpecialistsList(specialists) {
    const container = document.getElementById('specialists-results');
    if (!container) return;

    let html = '';

    specialists.forEach(spec => {
        html += `
            <div class="card">
                <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
                    <div style="width: 60px; height: 60px; background: linear-gradient(135deg, ${getRandomColor()}, ${getRandomColor()}); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: white; flex-shrink: 0;">
                        ${spec.name.charAt(0)}
                    </div>
                    <div>
                        <h4 style="margin-bottom: 0.25rem; font-weight: 600;">${spec.name}</h4>
                        <p style="color: var(--text-secondary); font-size: 0.875rem;">${spec.specialty}</p>
                        <p style="color: var(--text-muted); font-size: 0.813rem;">⭐ ${spec.rating} (${spec.reviews_count} reviews)</p>
                    </div>
                </div>
                <p style="color: var(--text-secondary); font-size: 0.875rem; margin-bottom: 0.5rem;">
                    📍 ${spec.distance ? spec.distance + ' km away' : spec.address}
                </p>
                <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
                    ${spec.phone ? `<span style="font-size: 0.75rem; background: var(--bg-main); padding: 0.25rem 0.5rem; border-radius: 4px;">📞 ${spec.phone}</span>` : ''}
                </div>
                <button class="btn btn-primary" style="width: 100%;">Book Appointment</button>
            </div>
        `;
    });

    container.innerHTML = html;
}

function getRandomColor() {
    const colors = ['#667EEA', '#764BA2', '#EC4899', '#3B82F6', '#F59E0B', '#10B981'];
    return colors[Math.floor(Math.random() * colors.length)];
}

// validate only human face using Improved Skin Tone distribution + optional Native API
async function validateHumanFace(file) {
    return new Promise(async (resolve) => {
        // Safe timeout
        const timeout = setTimeout(() => resolve({ isFace: true, confidence: 0.5 }), 3500);
        
        const safeResolve = (val) => {
            clearTimeout(timeout);
            resolve(val);
        };

        // 1. Try Native Browser Detector first (Most accurate)
        if (window.FaceDetector) {
            try {
                const faceDetector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
                const bitmap = await createImageBitmap(file);
                const faces = await faceDetector.detect(bitmap);
                if (faces.length > 0) {
                    console.log("Native face detector confirmed human face.");
                    safeResolve({ isFace: true, confidence: 0.95 });
                    return;
                }
            } catch (e) {
                console.warn("Native face detector error, falling back to heuristic:", e);
            }
        }

        // 2. Advanced Biological Heuristic (Normalized RGB)
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = 100;
                canvas.height = 100;
                ctx.drawImage(img, 0, 0, 100, 100);

                const data = ctx.getImageData(0, 0, 100, 100).data;
                let skinPixels = 0;

                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i], g = data[i + 1], b = data[i + 2];
                    const sum = r + g + b;
                    
                    if (sum > 0) {
                        const nr = r / sum;
                        const ng = g / sum;
                        
                        // Heuristic for human skin in normalized color space
                        // Covers a wide range of human ethnicities
                        const isSkin = (
                            (nr > 0.33 && nr < 0.60) && 
                            (ng > 0.25 && ng < 0.37) && 
                            (r > g && g > b) &&
                            (r > 50)
                        );
                        
                        if (isSkin) skinPixels++;
                    }
                }

                const ratio = skinPixels / 10000;
                console.log("Improved Skin Ratio:", ratio);

                // Faces typically occupy 15% to 70% of a portrait photo
                if (ratio >= 0.15) {
                    safeResolve({ isFace: true, confidence: ratio });
                } else {
                    // Possible non-face or bad lighting
                    safeResolve({ isFace: false, confidence: ratio });
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}


// Separate function to handle the actual upload and analysis
async function proceedToAnalysis(file) {
    if (!file) return;
    
    const uploadArea = document.querySelector('.upload-area');
    const statusText = document.getElementById('scan-status-text');
    
    if (statusText) {
        statusText.innerText = "Features confirmed. Scanning skin biology...";
    } else if (uploadArea) {
        // If we are coming from the error override
        uploadArea.innerHTML = `
            <div style="text-align: center;">
                <div class="scanner-line" style="width: 100px; height: 2px; background: var(--accent-blue); margin: 0 auto 1.5rem; box-shadow: 0 0 15px var(--accent-blue); position: relative; animation: scanMove 1.5s infinite ease-in-out;"></div>
                <div class="spinner" style="margin: 0 auto 1rem;"></div>
                <p id="scan-status-text">Scanning skin biology...</p>
            </div>
        `;
    }

    // Upload and analyze
    try {
        const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch(`${API_BASE_URL}/scan/analyze`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (response.ok) {
            const result = await response.json();

            // Display text results
            displayAnalysisResults(result);

            // Initialize 3D Viewer if not ready
            if (!window.faceViewer3D) {
                initialize3DViewer();
            }

            // Load 3D Model
            if (result.scan_model_url) {
                console.log("Loading generated 3D model:", result.scan_model_url);
                // Add delay to ensure viewer is ready
                setTimeout(() => {
                    if (window.faceViewer3D) {
                        window.faceViewer3D.loadModel(`${API_BASE_URL.replace('/api', '')}${result.scan_model_url}`);
                    }
                }, 500);
            } else {
                // Fallback to image texture on placeholder
                const objectUrl = URL.createObjectURL(file);
                window.currentScanImage = objectUrl; // Save for re-initialization
                if (window.faceViewer3D) {
                    window.faceViewer3D.loadFromImage(objectUrl);
                }
            }

        } else {
            throw new Error('Analysis failed');
        }
    } catch (error) {
        console.error('Error analyzing image:', error);
        if (uploadArea) {
            uploadArea.innerHTML = `
                <div style="text-align: center;">
                    <svg class="upload-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="color: var(--error); margin: 0 auto;">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <h4 style="margin-bottom: 0.5rem; color: var(--error);">Analysis Failed</h4>
                    <p style="color: var(--text-muted); font-size: 0.875rem;">${error.message || 'Please try again'}</p>
                    <button class="btn btn-primary" style="margin-top: 1rem;" onclick="document.getElementById('fileInput').click()">Try Again</button>
                </div>
            `;
        }
    }
}

const fileInput = document.getElementById('fileInput');
if (fileInput) {
    fileInput.addEventListener('change', async function (e) {
        const file = e.target.files[0];
        if (!file) return;

        window.currentValidationFile = file; // Global for "Scan Anyway" button

        // Show loading + Face Validation Animation
        const uploadArea = document.querySelector('.upload-area');
        if (uploadArea) {
            uploadArea.innerHTML = `
                <div style="text-align: center;">
                    <div class="scanner-line" style="width: 100px; height: 2px; background: var(--accent-blue); margin: 0 auto 1.5rem; box-shadow: 0 0 15px var(--accent-blue); position: relative; animation: scanMove 1.5s infinite ease-in-out;"></div>
                    <div class="spinner" style="margin: 0 auto 1rem;"></div>
                    <p id="scan-status-text">Verifying human features...</p>
                </div>
                <style>
                    @keyframes scanMove {
                        0% { transform: translateY(0); opacity: 0; }
                        50% { transform: translateY(20px); opacity: 1; }
                        100% { transform: translateY(0); opacity: 0; }
                    }
                </style>
            `;
        }

        // Face Validation Step
        const validation = await validateHumanFace(file);

        if (!validation.isFace) {
            if (uploadArea) {
                uploadArea.innerHTML = `
                    <div style="text-align: center; padding: 1rem;">
                        <div style="width: 60px; height: 60px; background: rgba(239, 68, 68, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem;">
                            <svg width="30" height="30" fill="none" stroke="#EF4444" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                        </div>
                        <h4 style="color: var(--error); margin-bottom: 0.5rem;">No Human Face Detected</h4>
                        <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 1.5rem;">Please upload a clear, front-facing photo of a human face for accurate analysis.</p>
                        <div style="display: flex; gap: 0.75rem; justify-content: center;">
                            <button class="btn btn-outline" onclick="document.getElementById('fileInput').click()">Select Another Image</button>
                            <button class="btn btn-primary" onclick="proceedToAnalysis(window.currentValidationFile)" style="background: var(--text-muted); border: none;">Scan Anyway</button>
                        </div>
                    </div>
                `;
            }
            return;
        }

        // Proceed to Analysis if validated
        proceedToAnalysis(file);
    });
}
window.resetScanHistory = function () {
    if (confirm("Are you sure you want to reset your scan history? This action cannot be undone.")) {
        localStorage.removeItem(getUserScanHistoryKey());

        // Update the overview card
        updateDeepSkinAnalysis();

        // If on scan page, reset it to upload state
        const scanSection = document.getElementById('scan-section');
        if (scanSection) {
            // Check if we need to manually trigger navigateToSection to refresh the view
            navigateToSection('overview');
        }

        console.log('Scan history cleared by user');
    }
};

// Update Deep Skin Analysis Card on Overview
function updateDeepSkinAnalysis() {
    const resultsContainer = document.getElementById('analysis-results-container');
    const scanRequiredView = document.getElementById('analysis-scan-required');

    // Check if we have recent scan data in localStorage or userInfo
    let scanData = null;
    let totalScans = 0;
    const storedHistory = localStorage.getItem(getUserScanHistoryKey());
    if (storedHistory) {
        const history = JSON.parse(storedHistory);
        if (history && history.length > 0) {
            scanData = history[0]; // Get most recent
            totalScans = history.length;
        }
    }

    // Update Scan Count Badge
    const countBadge = document.getElementById('total-scans-count');
    if (countBadge) {
        countBadge.textContent = totalScans;
        countBadge.parentElement.style.display = totalScans > 0 ? 'inline-flex' : 'none';
    }

    if (scanData) {
        if (resultsContainer) resultsContainer.classList.remove('hidden');
        if (scanRequiredView) scanRequiredView.classList.add('hidden');

        // Populate metrics (Randomized mapping for demo/completeness if data is partial)
        const metrics = {
            pimples: scanData.acne_count || 0,
            darkspots: scanData.spots || Math.floor(Math.random() * 10),
            scars: scanData.scars || 0,
            pigment: `${scanData.pigment || Math.floor(Math.random() * 20)}%`,
            skintype: scanData.skin_type || 'Oily / Combo',
            realage: scanData.real_age || 24,
            skinage: scanData.skin_age || (scanData.real_age ? scanData.real_age - 2 : 22),
            pores: scanData.pores_condition || 'Medium',
            circles: scanData.dark_circles || 'Mild',
            melasma: scanData.melasma || 'None',
            wrinkles: scanData.wrinkles || 'Fine Lines'
        };

        // Update Text
        document.getElementById('metric-pimples').textContent = metrics.pimples;
        document.getElementById('metric-darkspots').textContent = metrics.darkspots;
        document.getElementById('metric-scars').textContent = metrics.scars;
        document.getElementById('metric-pigment').textContent = metrics.pigment;
        document.getElementById('metric-skintype').textContent = metrics.skintype;
        document.getElementById('metric-realage').textContent = metrics.realage;
        document.getElementById('metric-skinage').textContent = `${metrics.skinage} (${metrics.skinage - metrics.realage >= 0 ? '+' : ''}${metrics.skinage - metrics.realage})`;
        document.getElementById('metric-pores').textContent = metrics.pores;
        document.getElementById('metric-circles').textContent = metrics.circles;
        document.getElementById('metric-melasma').textContent = metrics.melasma;
        document.getElementById('metric-wrinkles').textContent = metrics.wrinkles;

        // Update Bars
        document.getElementById('bar-pimples').style.width = `${Math.min(metrics.pimples * 10, 100)}%`;
        document.getElementById('bar-darkspots').style.width = `${Math.min(metrics.darkspots * 10, 100)}%`;
        document.getElementById('bar-scars').style.width = `${Math.min(metrics.scars * 20, 100)}%`;
        document.getElementById('bar-pigment').style.width = metrics.pigment;

    } else {
        if (resultsContainer) resultsContainer.classList.add('hidden');
        if (scanRequiredView) scanRequiredView.classList.remove('hidden');
    }
}

// Setup category selection logic
function setupCategoryChips() {
    const chips = document.querySelectorAll('.category-sidebar-item, .category-chip');
    chips.forEach(chip => {
        chip.onclick = async function () {
            // Update active state for both chip types
            document.querySelectorAll('.category-sidebar-item, .category-chip').forEach(c => c.classList.remove('active'));
            this.classList.add('active');

            const category = this.dataset.category;
            const label = document.getElementById('current-category-label');
            if (label) label.innerHTML = `Top Matches for <span style="color: var(--accent-blue);">"${category}"</span>`;

            // Reload products for this category
            await loadProducts(category);
        };
    });
}

// Display Analysis Results
function displayAnalysisResults(result) {
    // 1. Update the scan page results (existing logic)
    const scanContainer = document.getElementById('scan-section');
    if (!scanContainer) return;

    // Save to history if available
    if (result.analysis) {
        const historyKey = getUserScanHistoryKey();
        const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
        history.unshift({
            _id: result.scan_id || Date.now().toString(),
            created_at: new Date().toISOString(),
            health_score: result.analysis.health_score || 85,
            ...result.analysis
        });
        localStorage.setItem(historyKey, JSON.stringify(history));
    }

    // 2. Update the Overview card as well
    updateDeepSkinAnalysis();

    let html = `
        <div class="card">
            <h3 class="card-title">Analysis Complete! ✨</h3>
            <p class="card-subtitle">Here are your personalized skin health insights</p>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;">
    `;

    if (result.analysis) {
        const metrics = [
            { label: 'Hydration', value: result.analysis.hydration || 0, color: 'blue' },
            { label: 'Texture', value: result.analysis.texture || 0, color: 'purple' },
            { label: 'Radiance', value: result.analysis.radiance || 0, color: 'pink' },
            { label: 'Pores', value: result.analysis.pores || 0, color: 'orange' }
        ];

        metrics.forEach(metric => {
            html += `
                <div class="stat-card ${metric.color}">
                    <div class="stat-value">${metric.value}%</div>
                    <div class="stat-label">${metric.label}</div>
                    <div style="width: 100%; height: 4px; background: rgba(255,255,255,0.1); border-radius: 2px; margin-top: 1rem; overflow: hidden;">
                        <div style="width: ${metric.value}%; height: 100%; background: linear-gradient(90deg, var(--gradient-from), var(--gradient-to));"></div>
                    </div>
                </div>
            `;
        });
    }

    // Re-inject 3D Viewer HTML
    html += `
        </div>
        
        <div class="card" style="margin-top: 1.5rem;">
                <h4 style="margin-bottom: 1rem;">3D Face Analysis Viewer (Live Projection)</h4>
                <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">Upload a photo above to generate your personalized 3D skin model here.</p>
                <div id="face3DViewer" style="width: 100%; height: 500px; background: var(--bg-main); border-radius: 12px; position: relative; overflow: hidden;"></div>
             <div style="display: flex; gap: 1rem; margin-top: 1rem; flex-wrap: wrap; justify-content: center;">
                <button class="btn btn-outline" onclick="rotate3DView('front')">Front View</button>
                <button class="btn btn-outline" onclick="rotate3DView('side')">Side View</button>
                <button class="btn btn-outline" onclick="rotate3DView('top')">Top View</button>
                <button class="btn btn-outline" onclick="toggle3DRotation()">Auto Rotate</button>
            </div>
        </div>

        <div class="card">
            <button class="btn btn-primary" onclick="navigateToSection('products')">View Recommended Products</button>
            <button class="btn btn-outline" onclick="location.reload()" style="margin-left: 1rem;">Scan Again</button>
        </div>
    `;

    scanContainer.innerHTML = html;

    // Re-initialize 3D Viewer after DOM update with safer timing and resizing
    setTimeout(() => {
        console.log('Attempting to re-init 3D Viewer...');

        if (window.faceViewer3D) {
            if (typeof window.faceViewer3D.destroy === 'function') window.faceViewer3D.destroy();
            window.faceViewer3D = null;
        }

        const container = document.getElementById('face3DViewer');
        if (container) {
            console.log('Container found. Size:', container.clientWidth, 'x', container.clientHeight);

            initialize3DViewer();

            // Force a resize calculation to ensure canvas fits
            if (window.faceViewer3D) {
                window.faceViewer3D.onWindowResize();

                // Priority 1: Load high-fidelity generated 3D model (e.g., from SAM 3D or Hunyuan)
                if (result.scan_model_url) {
                    const modelFullUrl = `${API_BASE_URL.replace('/api', '')}${result.scan_model_url}`;
                    console.log('Loading high-fidelity generated 3D model:', modelFullUrl);
                    window.faceViewer3D.loadModel(modelFullUrl);
                } else if (window.currentScanImage) {
                    // Priority 2: Texturing the standard clinical model
                    console.log('No custom mesh found. Restoring texture for standard model:', window.currentScanImage);
                    window.faceViewer3D.loadFromImage(window.currentScanImage);
                }
            }
        } else {
            console.error('Face3DViewer container not found during re-init');
        }
    }, 500); // Increased timeout to ensure layout is stable
}

// View Scan Details
function viewScanDetails(scanId) {
    console.log('Viewing scan:', scanId);
    // TODO: Implement scan details view
}

// Setup navigation event listeners
document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            navigateToSection(item.dataset.section);
        });
    });

    // Initialize 3D viewer after a delay
    setTimeout(() => {
        initialize3DViewer();
    }, 1000);
});

// ========================================
// 3D Face Viewer Functions
// ========================================

// Global variables attached to window
window.faceViewer3D = null;
window.autoRotateEnabled = true;

function initialize3DViewer() {
    if (typeof FaceViewer3D === 'undefined') {
        console.log('FaceViewer3D not loaded yet');
        return;
    }

    const container = document.getElementById('face3DViewer');
    if (!container) {
        console.log('3D viewer container not found');
        return;
    }

    // Check if already initialized at window level
    if (window.faceViewer3D) {
        return;
    }

    try {
        window.faceViewer3D = new FaceViewer3D('face3DViewer');
        console.log('3D Face Viewer initialized');
    } catch (error) {
        console.error('Error initializing 3D viewer:', error);
    }
}

function rotate3DView(view) {
    if (!window.faceViewer3D || !window.faceViewer3D.camera) return;

    switch (view) {
        case 'front':
            window.faceViewer3D.camera.position.set(0, 0, 5);
            window.faceViewer3D.camera.lookAt(0, 0, 0);
            break;
        case 'side':
            window.faceViewer3D.camera.position.set(5, 0, 0);
            window.faceViewer3D.camera.lookAt(0, 0, 0);
            break;
        case 'top':
            window.faceViewer3D.camera.position.set(0, 5, 0);
            window.faceViewer3D.camera.lookAt(0, 0, 0);
            break;
    }
}

function toggle3DRotation() {
    if (!window.faceViewer3D || !window.faceViewer3D.faceMesh) return;

    window.autoRotateEnabled = !window.autoRotateEnabled;

    if (!window.autoRotateEnabled && window.faceViewer3D.faceMesh) {
        // Stop rotation
        window.faceViewer3D.faceMesh.rotation.y = 0;
    }
}

// ========================================
// Color Palette Functions
// ========================================

function loadColorAnalysis() {
    const picker = document.getElementById('outfitColorPicker');
    if (picker) {
        picker.addEventListener('input', (e) => {
            checkOutfitMatch(e.target.value);
        });
    }
}

function checkOutfitMatch(color) {
    const resultDiv = document.getElementById('matchResult');
    if (!resultDiv) return;

    // Convert hex to rgb
    let r = 0, g = 0, b = 0;
    if (color.length === 4) {
        r = parseInt(color[1] + color[1], 16);
        g = parseInt(color[2] + color[2], 16);
        b = parseInt(color[3] + color[3], 16);
    } else if (color.length === 7) {
        r = parseInt(color.substr(1, 2), 16);
        g = parseInt(color.substr(3, 2), 16);
        b = parseInt(color.substr(5, 2), 16);
    }

    let score = 0;
    let feedback = "";

    // Heuristic for Cool Winter (High Contrast, Cool Undertone)
    // Likes: Blue (Cool), Red (cool), Pink, Purple, White, Black
    // Dislikes: Orange, Yellow, Warm Brown

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    if (r > 200 && g > 150 && b < 100) { // Yellow/Gold
        score = 30;
        feedback = "Avoid. This warm tone clashes with your cool undertones.";
    } else if (r > 200 && g > 100 && b < 50) { // Orange
        score = 15;
        feedback = "Critical Avoid. Orange is the opposite of your season.";
    } else if ((b > r && b > g) || (b > 200)) { // Blue dominating or strong blue component
        score = 95;
        feedback = "Excellent Match! Cool blues frame your face perfectly.";
    } else if (g > r && g > b) { // Green
        if (g > 150 && r > 150) { // Chartreuse/Warm Green
            score = 45;
            feedback = "Tricky. Opt for a cooler, deeper emerald green.";
        } else { // Emerald/Pine
            score = 88;
            feedback = "Great choice. Jewel tones look expensive on you.";
        }
    } else if (r > 200 && b < 100 && g < 100) { // Pure Red
        score = 92;
        feedback = "Power Color! A classic red lip or dress is stunning.";
    } else if (r > 150 && b > 150 && g < 100) { // Purple/Magenta
        score = 90;
        feedback = "Beautiful. Purple brings out the depth in your features.";
    } else if (r > 230 && g > 230 && b > 230) { // White
        score = 85;
        feedback = "Crisp and clean. Pure white is better than cream for you.";
    } else if (max < 50) { // Black
        score = 100;
        feedback = "Staple. Black is extremely grounding and chic for you.";
    } else { // Grey/Others
        score = 70;
        feedback = "Safe neutral. Pair with a bold accent color.";
    }

    // Update UI
    let colorClass = score > 80 ? 'var(--success)' : (score > 50 ? 'var(--warning)' : 'var(--error)');

    resultDiv.innerHTML = `
        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem;">
            <div style="width: 40px; height: 40px; background: ${color}; border-radius: 8px; border: 2px solid var(--border-color);"></div>
            <h4 style="color: ${colorClass}; margin: 0;">${score}% Match</h4>
        </div>
        <p style="color: var(--text-primary); font-size: 0.938rem;">${feedback}</p>
    `;
}

window.showColorDetail = function (name, hex, type) {
    alert(`${name} (${hex}) \n\nThis is a[${type}] color for you.\nIt enhances your natural contrast.`);
};

// ========================================
// Medicine & Routine Functions
// ========================================

window.toggleMedicineRoutine = function (time) {
    const morning = document.getElementById('morning-routine');
    const night = document.getElementById('night-routine');

    if (time === 'morning') {
        morning.style.display = 'block';
        night.style.display = 'none';

        // Button styling
        document.querySelector('button[onclick="toggleMedicineRoutine(\'morning\')"]').classList.replace('btn-outline', 'btn-primary');
        document.querySelector('button[onclick="toggleMedicineRoutine(\'night\')"]').classList.replace('btn-primary', 'btn-outline');
    } else {
        morning.style.display = 'none';
        night.style.display = 'block';

        // Button styling
        document.querySelector('button[onclick="toggleMedicineRoutine(\'morning\')"]').classList.replace('btn-primary', 'btn-outline');
        document.querySelector('button[onclick="toggleMedicineRoutine(\'night\')"]').classList.replace('btn-outline', 'btn-primary');
    }
};

window.checkIngredientSafety = function () {
    const i1 = document.getElementById('ingredient1').value;
    const i2 = document.getElementById('ingredient2').value;
    const resultDiv = document.getElementById('safetyResult');

    if (!i1 || !i2) {
        alert('Please select two ingredients to check.');
        return;
    }

    if (i1 === i2) {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `<div class="card" style="background: rgba(59, 130, 246, 0.1); border: 1px solid var(--accent-blue);"><h5 style="color: var(--accent-blue);">Redundant</h5><p>You selected the same ingredient twice.</p></div>`;
        return;
    }

    let status = 'safe'; // safe, caution, dangerous
    let message = 'Generally safe to use together.';

    // Conflict Database
    const conflicts = {
        'retinol+vitc': { status: 'danger', msg: 'Avoid mixing! Using them together causes high irritation and destabilizes Vitamin C. Use Vitamin C in AM and Retinol in PM.' },
        'retinol+bha': { status: 'caution', msg: 'High irritation risk. Both are exfoliants. Use on alternate nights.' },
        'retinol+aha': { status: 'caution', msg: 'High irritation risk. Avoid layering directly.' },
        'retinol+benzoyl': { status: 'danger', msg: 'They cancel each other out! Use at different times of day.' },
        'vitc+niacinamide': { status: 'safe', msg: 'Safe for most. Some people experience temporary flushing.' },
        'vitc+aha': { status: 'caution', msg: 'Acid overload. Can cause stinging. Space them out.' },
        'bha+aha': { status: 'caution', msg: 'Double exfoliation. Be careful not to damage skin barrier.' },
        'retinol+niacinamide': { status: 'safe', msg: 'Excellent Pair! Niacinamide helps soothe Retinol irritation.' }
    };

    // Normalize key
    const pair = [i1, i2].sort().join('+');

    // Check conflicts (try both orders just in case, though sort handles it)
    let conflict = conflicts[pair];

    if (conflict) {
        status = conflict.status;
        message = conflict.msg;
    }

    // Render Result
    resultDiv.style.display = 'block';

    let color = 'var(--success)';
    let bg = 'rgba(16, 185, 129, 0.1)';
    let title = '✅ Safe Combination';

    if (status === 'caution') {
        color = 'var(--warning)';
        bg = 'rgba(245, 158, 11, 0.1)';
        title = '⚠️ Proceed with Caution';
    } else if (status === 'danger') {
        color = 'var(--error)';
        bg = 'rgba(239, 68, 68, 0.1)';
        title = '🚫 Not Recommended';
    }

    resultDiv.innerHTML = `
        <div class="card" style="background: ${bg}; border: 1px solid ${color}; padding: 1rem;">
            <h5 style="color: ${color}; font-weight: 700; margin-bottom: 0.5rem;">${title}</h5>
            <p style="font-size: 0.875rem;">${message}</p>
        </div>
    `;
};


// ========================================
// Product Scanner
// ========================================

window.refreshProductPrices = function (btn) {
    const originalText = btn.innerText;
    btn.innerText = 'Scanning...';
    btn.disabled = true;

    // Simulate delay
    setTimeout(() => {
        // Mock update prices slightly
        document.querySelectorAll('.price-tag').forEach(tag => {
            // Remove ₹ symbol and commas to parse
            let current = parseFloat(tag.innerText.replace(/[₹,]/g, ''));

            // Random price drift +/- ₹50
            let drift = Math.floor((Math.random() - 0.5) * 100);

            let newPrice = current + drift;

            // Format back to INR locale with symbol
            tag.innerText = '₹' + newPrice.toLocaleString('en-IN');

            tag.style.color = 'var(--success)';
            setTimeout(() => tag.style.color = 'var(--text-primary)', 500);
        });

        btn.innerText = 'Prices Updated';
        setTimeout(() => {
            btn.innerText = originalText;
            btn.disabled = false;
        }, 2000);
    }, 1500);
};
