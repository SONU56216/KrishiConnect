
// ==========================================
// KRISHICONNECT - REPORTS & ANALYTICS
// ==========================================

const STORAGE_KEYS = {
    farmers: "krishiconnect_farmers",
    buyers: "krishiconnect_buyers",
    products: "krishiconnect_products",
    crops: "krishiconnect_crops",
    orders: "krishiconnect_orders"
};

const STATUSES = [
    "Pending",
    "Confirmed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
];

function loadData(key) {
    try {
        const value = localStorage.getItem(key);
        if (!value) return [];

        const data = JSON.parse(value);
        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error(`Error loading ${key}:`, error);
        return [];
    }
}

const farmers = loadData(STORAGE_KEYS.farmers);
const buyers = loadData(STORAGE_KEYS.buyers);
const products = loadData(STORAGE_KEYS.products);
const crops = loadData(STORAGE_KEYS.crops);
const orders = loadData(STORAGE_KEYS.orders);


// ==========================================
// HELPERS
// ==========================================

function money(value) {
    return `NPR ${Number(value || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    })}`;
}

function getOrderDate(order) {
    const date = new Date(order.createdAt);
    return Number.isNaN(date.getTime()) ? null : date;
}

function showToast(message) {
    const toast = document.getElementById("reportToast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.reportToastTimer);

    window.reportToastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function setText(id, value) {
    document.getElementById(id).textContent = value;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
}


// ==========================================
// DATE FILTER
// ==========================================

const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");

let filteredOrders = [...orders];

function getFilteredOrders() {

    const startValue = startDateInput.value;
    const endValue = endDateInput.value;

    if (startValue && endValue && startValue > endValue) {
        showToast("Start date cannot be after end date.");
        return null;
    }

    return orders.filter(order => {

        const date = getOrderDate(order);

        if (!date) return false;

        const dateString = date.toISOString().slice(0, 10);

        if (startValue && dateString < startValue) return false;
        if (endValue && dateString > endValue) return false;

        return true;
    });
}

function applyDateFilter() {

    const result = getFilteredOrders();

    if (result === null) return;

    filteredOrders = result;

    renderSalesSummary();
    renderOrderStatus();
    renderMonthlySales();

    showToast("Report filter applied.");
}

function resetDateFilter() {

    startDateInput.value = "";
    endDateInput.value = "";

    filteredOrders = [...orders];

    renderSalesSummary();
    renderOrderStatus();
    renderMonthlySales();

    showToast("Report filters reset.");
}


// ==========================================
// PLATFORM OVERVIEW
// ==========================================

function renderPlatformOverview() {

    setText("reportFarmers", farmers.length);
    setText("reportBuyers", buyers.length);
    setText("reportProducts", products.length);
    setText("reportCrops", crops.length);
}


// ==========================================
// SALES AND ORDERS SUMMARY
// ==========================================

function renderSalesSummary() {

    const total = filteredOrders.length;

    const pending = filteredOrders.filter(
        order => order.status === "Pending"
    ).length;

    const delivered = filteredOrders.filter(
        order => order.status === "Delivered"
    ).length;

    const cancelled = filteredOrders.filter(
        order => order.status === "Cancelled"
    ).length;

    const orderValue = filteredOrders
        .filter(order => order.status !== "Cancelled")
        .reduce((sum, order) => {
            return sum + Number(order.total || 0);
        }, 0);

    const deliveredSales = filteredOrders
        .filter(order => order.status === "Delivered")
        .reduce((sum, order) => {
            return sum + Number(order.total || 0);
        }, 0);

    setText("reportOrders", total);
    setText("reportPending", pending);
    setText("reportDelivered", delivered);
    setText("reportCancelled", cancelled);

    setText("reportOrderValue", money(orderValue));
    setText("reportDeliveredSales", money(deliveredSales));
}


// ==========================================
// ORDER STATUS REPORT
// ==========================================

function renderOrderStatus() {

    const container = document.getElementById("orderStatusReport");
    container.innerHTML = "";

    const colors = {
        Pending: "#d99a32",
        Confirmed: "#21834a",
        Processing: "#477ac0",
        Shipped: "#8056bd",
        Delivered: "#21945b",
        Cancelled: "#d45d50"
    };

    STATUSES.forEach(status => {

        const count = filteredOrders.filter(
            order => order.status === status
        ).length;

        const percentage = filteredOrders.length
            ? (count / filteredOrders.length) * 100
            : 0;

        const item = createElement("div", "status-report-item");

        const heading = createElement("div", "status-report-heading");

        const name = createElement("span", "status-report-name", status);
        const value = createElement(
            "strong",
            "",
            `${count} (${percentage.toFixed(1)}%)`
        );

        heading.append(name, value);

        const track = createElement("div", "status-report-track");
        const bar = createElement("div", "status-report-bar");

        bar.style.width = `${percentage}%`;
        bar.style.backgroundColor = colors[status];

        track.appendChild(bar);
        item.append(heading, track);
        container.appendChild(item);
    });
}


// ==========================================
// MONTHLY SALES REPORT
// ==========================================

function renderMonthlySales() {

    const container = document.getElementById("monthlySalesReport");
    container.innerHTML = "";

    const monthlyData = {};

    filteredOrders
        .filter(order => order.status === "Delivered")
        .forEach(order => {

            const date = getOrderDate(order);

            if (!date) return;

            const key = `${date.getFullYear()}-${String(
                date.getMonth() + 1
            ).padStart(2, "0")}`;

            if (!monthlyData[key]) {
                monthlyData[key] = {
                    amount: 0,
                    count: 0
                };
            }

            monthlyData[key].amount += Number(order.total || 0);
            monthlyData[key].count += 1;
        });

    const months = Object.entries(monthlyData)
        .sort((a, b) => a[0].localeCompare(b[0]));

    if (!months.length) {
        container.appendChild(
            createElement(
                "div",
                "report-empty",
                "No delivered sales available for this period."
            )
        );
        return;
    }

    const maximum = Math.max(
        ...months.map(item => item[1].amount),
        1
    );

    months.forEach(([key, data]) => {

        const [year, month] = key.split("-");

        const label = new Date(
            Number(year),
            Number(month) - 1,
            1
        ).toLocaleDateString("en-US", {
            month: "short",
            year: "numeric"
        });

        const item = createElement("div", "monthly-report-item");

        const heading = createElement("div", "monthly-report-heading");

        heading.append(
            createElement("strong", "", label),
            createElement(
                "span",
                "",
                `${money(data.amount)} · ${data.count} orders`
            )
        );

        const track = createElement("div", "monthly-report-track");
        const bar = createElement("div", "monthly-report-bar");

        bar.style.width = `${(data.amount / maximum) * 100}%`;

        track.appendChild(bar);
        item.append(heading, track);
        container.appendChild(item);
    });
}


// ==========================================
// CROP PRODUCTION SUMMARY
// ==========================================

function renderCropSummary() {

    const totalArea = crops.reduce((sum, crop) => {
        return sum + Number(crop.area || 0);
    }, 0);

    const growing = crops.filter(crop =>
        String(crop.status || "").toLowerCase() === "growing"
    ).length;

    setText("cropRecordCount", crops.length);
    setText("growingCropCount", growing);
    setText("cultivatedArea", `${totalArea.toFixed(2)} acres`);

    const cropGroups = {};

    crops.forEach(crop => {

        const name = crop.name || "Unknown";

        if (!cropGroups[name]) {
            cropGroups[name] = {
                count: 0,
                area: 0
            };
        }

        cropGroups[name].count += 1;
        cropGroups[name].area += Number(crop.area || 0);
    });

    const tbody = document.getElementById("cropReportBody");
    const empty = document.getElementById("emptyCropReport");

    tbody.innerHTML = "";

    const entries = Object.entries(cropGroups)
        .sort((a, b) => b[1].area - a[1].area);

    empty.hidden = entries.length > 0;

    entries.forEach(([name, data]) => {

        const row = document.createElement("tr");

        const nameCell = createElement("td", "", name);
        const countCell = createElement("td", "", data.count);
        const areaCell = createElement(
            "td",
            "",
            data.area.toFixed(2)
        );

        row.append(nameCell, countCell, areaCell);
        tbody.appendChild(row);
    });
}


// ==========================================
// CSV EXPORT
// ==========================================

function escapeCSV(value) {

    const text = String(value ?? "");

    return `"${text.replaceAll('"', '""')}"`;
}

function exportCSV() {

    if (!filteredOrders.length) {
        showToast("No orders available to export.");
        return;
    }

    const headers = [
        "Order ID",
        "Buyer",
        "Buyer Phone",
        "Product",
        "Farmer",
        "Quantity",
        "Unit",
        "Price Per Unit",
        "Total",
        "Delivery Location",
        "Payment Method",
        "Status",
        "Order Date"
    ];

    const rows = filteredOrders.map(order => [

        order.id,
        order.buyerName,
        order.buyerPhone,
        order.productName,
        order.farmerName,
        order.quantity,
        order.productUnit,
        order.pricePerUnit,
        order.total,
        order.deliveryLocation,
        order.paymentMethod,
        order.status,
        order.createdAt

    ]);

    const csv = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `krishiconnect-orders-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showToast("CSV report downloaded.");
}


// ==========================================
// EVENT LISTENERS
// ==========================================

document.getElementById("applyFilter")
    .addEventListener("click", applyDateFilter);

document.getElementById("resetFilter")
    .addEventListener("click", resetDateFilter);

document.getElementById("exportReport")
    .addEventListener("click", exportCSV);


// ==========================================
// INITIALIZE REPORTS
// ==========================================

renderPlatformOverview();
renderCropSummary();
renderSalesSummary();
renderOrderStatus();
renderMonthlySales();

console.log("KrishiConnect Reports loaded successfully!");
