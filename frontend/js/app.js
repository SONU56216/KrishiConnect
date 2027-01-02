
// ==========================================
// KRISHICONNECT - MAIN FRONTEND JAVASCRIPT
// ==========================================


// DOM ELEMENTS
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const pageTitle = document.getElementById("pageTitle");
const dashboardPage = document.getElementById("dashboardPage");
const placeholderPage = document.getElementById("placeholderPage");
const placeholderTitle = document.getElementById("placeholderTitle");
const toast = document.getElementById("toast");


// ==========================================
// CURRENT DATE
// ==========================================

const currentDate = document.getElementById("currentDate");

if (currentDate) {
    currentDate.textContent = new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


// ==========================================
// MOBILE SIDEBAR
// ==========================================

if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });
}


// ==========================================
// TOAST MESSAGE
// ==========================================

let toastTimer;

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// ==========================================
// NAVIGATION
// ==========================================

const navLinks = document.querySelectorAll(".nav-link");

function navigateToPage(page, link = null) {

    // DASHBOARD
    if (page === "settings") {
    window.location.href = "pages/settings.html";
    return;
}
    if (page === "reports") {
    window.location.href = "pages/reports.html";
    return;
}
    if (page === "orders") {
    window.location.href = "pages/orders.html";
    return;
}
    if (page === "crops") {
    window.location.href = "pages/crops.html";
    return;
}
    if (page === "dashboard") {

        navLinks.forEach(item => {
            item.classList.remove("active");
        });

        if (link) {
            link.classList.add("active");
        } else {
            const dashboardLink =
                document.querySelector('.nav-link[data-page="dashboard"]');

            if (dashboardLink) {
                dashboardLink.classList.add("active");
            }
        }

        if (dashboardPage) dashboardPage.hidden = false;
        if (placeholderPage) placeholderPage.hidden = true;

        if (pageTitle) pageTitle.textContent = "Dashboard";

        if (sidebar) sidebar.classList.remove("open");

        return;
    }


    // FARMERS MANAGEMENT
    if (page === "farmers") {
        window.location.href = "pages/farmers.html";
        return;
    }


    // BUYERS MANAGEMENT
    if (page === "buyers") {
        window.location.href = "pages/buyers.html";
        return;
    }


    // MARKETPLACE MANAGEMENT
    if (page === "marketplace") {
        window.location.href = "pages/marketplace.html";
        return;
    }


    // OTHER PAGES
    navLinks.forEach(item => {
        item.classList.remove("active");
    });

    if (link) {
        link.classList.add("active");
    }

    if (dashboardPage) dashboardPage.hidden = true;
    if (placeholderPage) placeholderPage.hidden = false;

    const formattedTitle = page
        .replace("-", " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());

    if (pageTitle) {
        pageTitle.textContent = formattedTitle;
    }

    if (placeholderTitle) {
        placeholderTitle.textContent = formattedTitle;
    }

    showToast(formattedTitle + " page is coming soon.");

    if (sidebar) sidebar.classList.remove("open");
}


// NAV LINK EVENTS
navLinks.forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        const page = link.dataset.page;

        if (!page) return;

        navigateToPage(page, link);

    });

});


// ==========================================
// QUICK ACTIONS
// ==========================================

const quickActions = document.querySelectorAll(".quick-action");

quickActions.forEach(button => {

    button.addEventListener("click", () => {

        const page = button.dataset.action;

        if (!page) return;

        const targetLink = document.querySelector(
            `.nav-link[data-page="${page}"]`
        );

        if (targetLink) {
            targetLink.click();
        } else {
            navigateToPage(page);
        }

    });

});


// ==========================================
// BACK TO DASHBOARD
// ==========================================

const backDashboard = document.getElementById("backDashboard");

if (backDashboard) {

    backDashboard.addEventListener("click", () => {
        navigateToPage("dashboard");
    });

}


// ==========================================
// MARKETPLACE BUTTON
// ==========================================

const marketplaceButton = document.getElementById("marketplaceButton");

if (marketplaceButton) {

    marketplaceButton.addEventListener("click", () => {
        navigateToPage("marketplace");
    });

}


// ==========================================
// VIEW PRODUCTS
// ==========================================

const viewProductsButton =
    document.getElementById("viewProductsButton");

if (viewProductsButton) {

    viewProductsButton.addEventListener("click", () => {
        navigateToPage("marketplace");
    });

}


// ==========================================
// VIEW ORDERS
// ==========================================

const viewOrdersButton =
    document.getElementById("viewOrdersButton");

if (viewOrdersButton) {

    viewOrdersButton.addEventListener("click", () => {
        navigateToPage("orders");
    });

}


// ==========================================
// NOTIFICATION
// ==========================================

const notificationButton =
    document.getElementById("notificationButton");

if (notificationButton) {

    notificationButton.addEventListener("click", () => {
        showToast("You have no new notifications.");
    });

}


// ==========================================
// SUPPORT
// ==========================================

const helpButton = document.getElementById("helpButton");

if (helpButton) {

    helpButton.addEventListener("click", () => {
        showToast("Agriculture support will be available soon.");
    });

}


// ==========================================
// DASHBOARD SAMPLE DATA
// ==========================================

const dashboardData = {
    farmers: 125,
    products: 48,
    orders: 86,
    buyers: 64
};


const farmerCount = document.getElementById("farmerCount");
const productCount = document.getElementById("productCount");
const orderCount = document.getElementById("orderCount");
const buyerCount = document.getElementById("buyerCount");

if (farmerCount) {
    farmerCount.textContent = dashboardData.farmers;
}

if (productCount) {
    productCount.textContent = dashboardData.products;
}

if (orderCount) {
    orderCount.textContent = dashboardData.orders;
}

if (buyerCount) {
    buyerCount.textContent = dashboardData.buyers;
}


// ==========================================
// INITIALIZATION
// ==========================================

console.log("KrishiConnect frontend loaded successfully!");
