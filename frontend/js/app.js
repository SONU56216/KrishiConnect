
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const pageTitle = document.getElementById("pageTitle");
const dashboardPage = document.getElementById("dashboardPage");
const placeholderPage = document.getElementById("placeholderPage");
const placeholderTitle = document.getElementById("placeholderTitle");
const toast = document.getElementById("toast");

// CURRENT DATE
const currentDate = document.getElementById("currentDate");

currentDate.textContent = new Date().toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
});

// MOBILE SIDEBAR
menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

// TOAST MESSAGE
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// NAVIGATION
const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();

        const page = link.dataset.page;
        if (page === "farmers") {
    window.location.href = "pages/farmers.html";
    return;
}
if (page === "buyers") {
    window.location.href = "pages/buyers.html";
    return;
}

        navLinks.forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

        if (page === "dashboard") {
            dashboardPage.hidden = false;
            placeholderPage.hidden = true;
            pageTitle.textContent = "Dashboard";
        } else {
            dashboardPage.hidden = true;
            placeholderPage.hidden = false;

            const formattedTitle = page
                .replace("-", " ")
                .replace(/\b\w/g, letter => letter.toUpperCase());

            pageTitle.textContent = formattedTitle;
            placeholderTitle.textContent = formattedTitle;

            showToast(formattedTitle + " page is coming soon.");
        }

        sidebar.classList.remove("open");
    });
});

// QUICK ACTIONS
const quickActions = document.querySelectorAll(".quick-action");

quickActions.forEach(button => {
    button.addEventListener("click", () => {
        const page = button.dataset.action;

        const targetLink = document.querySelector(
            `.nav-link[data-page="${page}"]`
        );

        if (targetLink) {
            targetLink.click();
        }
    });
});

// BACK TO DASHBOARD
document.getElementById("backDashboard").addEventListener("click", () => {
    document.querySelector('[data-page="dashboard"]').click();
});

// MARKETPLACE BUTTON
document.getElementById("marketplaceButton").addEventListener("click", () => {
    document.querySelector('[data-page="marketplace"]').click();
});

// VIEW PRODUCTS
document.getElementById("viewProductsButton").addEventListener("click", () => {
    document.querySelector('[data-page="marketplace"]').click();
});

// VIEW ORDERS
document.getElementById("viewOrdersButton").addEventListener("click", () => {
    document.querySelector('[data-page="orders"]').click();
});

// NOTIFICATION
document.getElementById("notificationButton").addEventListener("click", () => {
    showToast("You have no new notifications.");
});

// SUPPORT
document.getElementById("helpButton").addEventListener("click", () => {
    showToast("Agriculture support will be available soon.");
});

// SAMPLE DASHBOARD DATA
const dashboardData = {
    farmers: 125,
    products: 48,
    orders: 86,
    buyers: 64
};

document.getElementById("farmerCount").textContent =
    dashboardData.farmers;

document.getElementById("productCount").textContent =
    dashboardData.products;

document.getElementById("orderCount").textContent =
    dashboardData.orders;

document.getElementById("buyerCount").textContent =
    dashboardData.buyers;

console.log("KrishiConnect frontend loaded successfully!");
