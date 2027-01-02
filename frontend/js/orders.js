
// ==========================================
// KRISHICONNECT - ORDERS MANAGEMENT
// ==========================================

const ORDER_KEY = "krishiconnect_orders";
const PRODUCT_KEY = "krishiconnect_products";
const BUYER_KEY = "krishiconnect_buyers";

const VALID_STATUSES = [
    "Pending",
    "Confirmed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
];

// DOM ELEMENTS
const orderForm = document.getElementById("orderForm");
const formPanel = document.getElementById("orderFormPanel");
const tableBody = document.getElementById("ordersTableBody");
const emptyOrders = document.getElementById("emptyOrders");

const buyerSelect = document.getElementById("orderBuyer");
const buyerName = document.getElementById("orderBuyerName");
const buyerPhone = document.getElementById("orderBuyerPhone");

const productSelect = document.getElementById("orderProduct");
const quantityInput = document.getElementById("orderQuantity");
const priceInput = document.getElementById("orderPrice");
const totalInput = document.getElementById("orderTotal");
const stockMessage = document.getElementById("availableStock");

const deliveryLocation = document.getElementById("orderLocation");
const paymentMethod = document.getElementById("orderPayment");
const orderNotes = document.getElementById("orderNotes");

const searchInput = document.getElementById("searchOrder");
const statusFilter = document.getElementById("filterOrderStatus");
const toast = document.getElementById("orderToast");


// ==========================================
// STORAGE HELPERS
// ==========================================

function readStorage(key) {
    try {
        const value = localStorage.getItem(key);
        if (!value) return [];

        const data = JSON.parse(value);
        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error(`Could not read ${key}:`, error);
        return [];
    }
}

let orders = readStorage(ORDER_KEY);
let products = readStorage(PRODUCT_KEY);
let buyers = readStorage(BUYER_KEY);


function saveAllData() {
    try {
        // Save product stock and order data together.
        // Restore original data if either save fails.
        const oldOrders = localStorage.getItem(ORDER_KEY);
        const oldProducts = localStorage.getItem(PRODUCT_KEY);

        localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
        localStorage.setItem(ORDER_KEY, JSON.stringify(orders));

        return true;

    } catch (error) {
        console.error("Could not save order data:", error);
        showToast("Storage error. Changes could not be saved.");
        return false;
    }
}


// ==========================================
// TOAST
// ==========================================

let toastTimer;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// ==========================================
// FORMAT HELPERS
// ==========================================

function formatPrice(value) {
    return Number(value || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

function formatDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    return cell;
}


// ==========================================
// LOAD BUYERS INTO SELECT
// ==========================================

function renderBuyerOptions() {

    buyerSelect.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent =
        "Select a registered buyer (optional)";

    buyerSelect.appendChild(defaultOption);

    buyers.forEach(buyer => {

        const option = document.createElement("option");

        option.value = String(buyer.id);
        option.textContent =
            `${buyer.name} - ${buyer.phone || "No phone"}`;

        buyerSelect.appendChild(option);
    });
}


// ==========================================
// LOAD AVAILABLE PRODUCTS
// ==========================================

function renderProductOptions() {

    productSelect.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select product";

    productSelect.appendChild(defaultOption);

    products
        .filter(product =>
            product.availability === "Available" &&
            Number(product.quantity) > 0
        )
        .forEach(product => {

            const option = document.createElement("option");

            option.value = String(product.id);

            option.textContent =
                `${product.name} - NPR ${formatPrice(product.price)}/${product.unit} (${product.quantity} ${product.unit} available)`;

            productSelect.appendChild(option);
        });
}


// ==========================================
// BUYER SELECTION
// ==========================================

buyerSelect.addEventListener("change", () => {

    const buyer = buyers.find(
        item => String(item.id) === buyerSelect.value
    );

    if (!buyer) return;

    buyerName.value = buyer.name || "";
    buyerPhone.value = buyer.phone || "";

    if (buyer.location) {
        deliveryLocation.value = buyer.location;
    }
});


// ==========================================
// PRODUCT SELECTION
// ==========================================

function getSelectedProduct() {

    return products.find(
        product => String(product.id) === productSelect.value
    );
}

function updateOrderCalculation() {

    const product = getSelectedProduct();

    if (!product) {
        priceInput.value = "";
        totalInput.value = "0";
        stockMessage.textContent =
            "Select a product to see available stock.";

        quantityInput.removeAttribute("max");
        return;
    }

    const stock = Number(product.quantity);
    const price = Number(product.price);

    priceInput.value = `NPR ${formatPrice(price)}`;
    stockMessage.textContent =
        `Available stock: ${stock} ${product.unit}`;

    quantityInput.max = stock;

    const quantity = Number(quantityInput.value);

    if (quantity > 0 && quantity <= stock) {
        totalInput.value =
            `NPR ${formatPrice(quantity * price)}`;
    } else {
        totalInput.value = "0";
    }
}

productSelect.addEventListener("change", () => {
    quantityInput.value = "";
    updateOrderCalculation();
});

quantityInput.addEventListener("input", updateOrderCalculation);


// ==========================================
// OPEN AND CLOSE FORM
// ==========================================

function openOrderForm() {

    orderForm.reset();

    renderBuyerOptions();
    renderProductOptions();

    priceInput.value = "";
    totalInput.value = "0";

    stockMessage.textContent =
        "Select a product to see available stock.";

    formPanel.hidden = false;

    formPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function closeOrderForm() {
    formPanel.hidden = true;
    orderForm.reset();
    priceInput.value = "";
    totalInput.value = "0";
}


// ==========================================
// CREATE ORDER
// ==========================================

orderForm.addEventListener("submit", event => {

    event.preventDefault();

    // Refresh products before validating stock.
    products = readStorage(PRODUCT_KEY);

    const product = getSelectedProduct();

    if (!product) {
        showToast("Please select a valid product.");
        return;
    }

    const name = buyerName.value.trim();
    const phone = buyerPhone.value.trim();
    const quantity = Number(quantityInput.value);
    const location = deliveryLocation.value.trim();

    if (!name || !/^[0-9]{10}$/.test(phone)) {
        showToast("Enter buyer name and a valid 10-digit phone.");
        return;
    }

    if (
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        quantity > Number(product.quantity)
    ) {
        showToast("Please enter a valid quantity within available stock.");
        return;
    }

    if (!location) {
        showToast("Please enter delivery location.");
        return;
    }

    if (
        product.availability !== "Available" ||
        Number(product.quantity) <= 0
    ) {
        showToast("This product is no longer available.");
        renderProductOptions();
        return;
    }

    const oldProducts = JSON.stringify(products);
    const oldOrders = JSON.stringify(orders);

    const total = quantity * Number(product.price);

    const newOrder = {
        id: Date.now(),
        buyerId: buyerSelect.value || null,
        buyerName: name,
        buyerPhone: phone,

        productId: product.id,
        productName: product.name,
        farmerName: product.farmer,
        productUnit: product.unit,

        quantity,
        pricePerUnit: Number(product.price),
        total,

        deliveryLocation: location,
        paymentMethod: paymentMethod.value,
        notes: orderNotes.value.trim(),

        status: "Pending",
        stockRestored: false,

        createdAt: new Date().toISOString()
    };

    // Reduce marketplace stock.
    product.quantity = Number(product.quantity) - quantity;

    if (product.quantity <= 0) {
        product.quantity = 0;
        product.availability = "Sold Out";
    }

    orders.push(newOrder);

    if (!saveAllData()) {
        products = JSON.parse(oldProducts);
        orders = JSON.parse(oldOrders);
        return;
    }

    renderOrders();
    updateStatistics();

    closeOrderForm();

    showToast("Order placed successfully!");
});


// ==========================================
// RESTORE PRODUCT STOCK
// ==========================================

function restoreStock(order) {

    if (order.stockRestored) return;

    const product = products.find(
        item => item.id === order.productId
    );

    if (!product) {
        return;
    }

    product.quantity =
        Number(product.quantity || 0) + Number(order.quantity || 0);

    if (product.quantity > 0 && product.availability === "Sold Out") {
        product.availability = "Available";
    }

    order.stockRestored = true;
}


// ==========================================
// UPDATE ORDER STATUS
// ==========================================

function updateOrderStatus(orderId, newStatus) {

    if (!VALID_STATUSES.includes(newStatus)) {
        showToast("Invalid order status.");
        renderOrders();
        return;
    }

    const order = orders.find(
        item => item.id === orderId
    );

    if (!order) return;

    if (order.status === "Cancelled") {
        showToast("Cancelled orders cannot be changed.");
        renderOrders();
        return;
    }

    if (order.status === "Delivered" && newStatus !== "Delivered") {
        showToast("Delivered orders cannot be changed.");
        renderOrders();
        return;
    }

    const oldProducts = JSON.stringify(products);
    const oldOrders = JSON.stringify(orders);

    if (newStatus === "Cancelled") {
        restoreStock(order);
    }

    order.status = newStatus;
    order.updatedAt = new Date().toISOString();

    if (!saveAllData()) {
        products = JSON.parse(oldProducts);
        orders = JSON.parse(oldOrders);
        renderOrders();
        return;
    }

    renderOrders();
    updateStatistics();

    showToast(`Order #${order.id} updated to ${newStatus}.`);
}


// ==========================================
// DELETE ORDER
// ==========================================

function deleteOrder(orderId) {

    const order = orders.find(item => item.id === orderId);

    if (!order) return;

    if (
        order.status !== "Cancelled" &&
        order.status !== "Delivered"
    ) {
        showToast("Cancel the order before deleting it.");
        return;
    }

    if (!confirm(`Delete order #${order.id}?`)) return;

    const oldOrders = [...orders];

    orders = orders.filter(item => item.id !== orderId);

    if (!saveAllData()) {
        orders = oldOrders;
        return;
    }

    renderOrders();
    updateStatistics();

    showToast("Order deleted successfully.");
}


// ==========================================
// RENDER ORDERS
// ==========================================

function renderOrders() {

    tableBody.innerHTML = "";

    const keyword = searchInput.value.toLowerCase().trim();
    const selectedStatus = statusFilter.value;

    const filteredOrders = orders.filter(order => {

        const searchableText = [
            order.id,
            order.buyerName,
            order.buyerPhone,
            order.productName,
            order.farmerName,
            order.deliveryLocation
        ].join(" ").toLowerCase();

        return (
            searchableText.includes(keyword) &&
            (!selectedStatus || order.status === selectedStatus)
        );
    });

    emptyOrders.hidden = filteredOrders.length > 0;

    filteredOrders
        .slice()
        .reverse()
        .forEach(order => {

            const row = document.createElement("tr");

            row.appendChild(createCell(`#${order.id}`));
            row.appendChild(createCell(order.buyerName));
            row.appendChild(createCell(order.productName));

            row.appendChild(
                createCell(`${order.quantity} ${order.productUnit}`)
            );

            row.appendChild(
                createCell(`NPR ${formatPrice(order.total)}`)
            );

            row.appendChild(
                createCell(formatDate(order.createdAt))
            );

            // STATUS SELECT
            const statusCell = document.createElement("td");
            const statusSelect = document.createElement("select");

            statusSelect.className =
                `order-status-select status-${order.status.toLowerCase().replaceAll(" ", "-")}`;

            VALID_STATUSES.forEach(status => {

                const option = document.createElement("option");

                option.value = status;
                option.textContent = status;
                option.selected = status === order.status;

                statusSelect.appendChild(option);
            });

            statusSelect.disabled =
                order.status === "Cancelled" ||
                order.status === "Delivered";

            statusSelect.addEventListener("change", () => {
                updateOrderStatus(order.id, statusSelect.value);
            });

            statusCell.appendChild(statusSelect);
            row.appendChild(statusCell);

            // ACTIONS
            const actionCell = document.createElement("td");

            const viewButton = document.createElement("button");
            viewButton.type = "button";
            viewButton.className = "table-action edit-action";
            viewButton.title = "View Order";
            viewButton.innerHTML = '<i class="fa-solid fa-eye"></i>';

            viewButton.addEventListener("click", () => {
                viewOrder(order.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "table-action delete-action";
            deleteButton.title = "Delete Order";
            deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';

            deleteButton.addEventListener("click", () => {
                deleteOrder(order.id);
            });

            actionCell.append(viewButton, deleteButton);
            row.appendChild(actionCell);

            tableBody.appendChild(row);
        });
}


// ==========================================
// VIEW ORDER DETAILS
// ==========================================

function viewOrder(orderId) {

    const order = orders.find(item => item.id === orderId);

    if (!order) return;

    const details = [
        `Order ID: #${order.id}`,
        `Buyer: ${order.buyerName}`,
        `Buyer Phone: ${order.buyerPhone}`,
        `Product: ${order.productName}`,
        `Farmer: ${order.farmerName}`,
        `Quantity: ${order.quantity} ${order.productUnit}`,
        `Price per Unit: NPR ${formatPrice(order.pricePerUnit)}`,
        `Total: NPR ${formatPrice(order.total)}`,
        `Delivery Location: ${order.deliveryLocation}`,
        `Payment Method: ${order.paymentMethod}`,
        `Status: ${order.status}`,
        `Order Date: ${formatDate(order.createdAt)}`,
        `Notes: ${order.notes || "None"}`
    ];

    alert(details.join("\n"));
}


// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateStatistics() {

    document.getElementById("totalOrders").textContent =
        orders.length;

    document.getElementById("pendingOrders").textContent =
        orders.filter(order => order.status === "Pending").length;

    document.getElementById("deliveredOrders").textContent =
        orders.filter(order => order.status === "Delivered").length;

    const totalValue = orders
        .filter(order => order.status !== "Cancelled")
        .reduce((total, order) => {
            return total + Number(order.total || 0);
        }, 0);

    document.getElementById("totalOrderValue").textContent =
        `NPR ${formatPrice(totalValue)}`;
}


// ==========================================
// SEARCH AND FILTER
// ==========================================

searchInput.addEventListener("input", renderOrders);
statusFilter.addEventListener("change", renderOrders);


// ==========================================
// BUTTON EVENTS
// ==========================================

document.getElementById("openOrderForm")
    .addEventListener("click", openOrderForm);

document.getElementById("closeOrderForm")
    .addEventListener("click", closeOrderForm);

document.getElementById("cancelOrderForm")
    .addEventListener("click", closeOrderForm);


// ==========================================
// INITIALIZE
// ==========================================

renderBuyerOptions();
renderProductOptions();
renderOrders();
updateStatistics();

console.log("KrishiConnect Orders Management loaded successfully!");
