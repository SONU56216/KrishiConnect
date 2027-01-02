
// KRISHICONNECT MARKETPLACE MANAGEMENT

const STORAGE_KEY = "krishiconnect_products";

// HTML ELEMENTS
const productForm = document.getElementById("productForm");
const formPanel = document.getElementById("productFormPanel");
const productsGrid = document.getElementById("productsGrid");
const emptyProducts = document.getElementById("emptyProducts");

const productId = document.getElementById("productId");
const productName = document.getElementById("productName");
const productCategory = document.getElementById("productCategory");
const productQuantity = document.getElementById("productQuantity");
const productUnit = document.getElementById("productUnit");
const productPrice = document.getElementById("productPrice");
const productLocation = document.getElementById("productLocation");
const farmerName = document.getElementById("farmerName");
const farmerPhone = document.getElementById("farmerPhone");
const harvestDate = document.getElementById("harvestDate");
const productAvailability = document.getElementById("productAvailability");
const productDescription = document.getElementById("productDescription");

const searchInput = document.getElementById("searchProduct");
const categoryFilter = document.getElementById("filterCategory");
const availabilityFilter = document.getElementById("filterAvailability");

const saveButton = document.getElementById("saveProductButton");
const formTitle = document.getElementById("productFormTitle");

const toast = document.getElementById("marketplaceToast");


// LOAD PRODUCTS
function loadProducts() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) return [];

        const parsedData = JSON.parse(savedData);

        return Array.isArray(parsedData) ? parsedData : [];

    } catch (error) {
        console.error("Could not load products:", error);
        return [];
    }
}

let products = loadProducts();


// SAVE PRODUCTS
function saveProducts() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
        return true;
    } catch (error) {
        console.error("Could not save products:", error);
        showToast("Storage error. Product could not be saved.");
        return false;
    }
}


// TOAST MESSAGE
let toastTimer;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// FORMAT PRICE
function formatPrice(price) {
    return Number(price).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}


// FORMAT DATE
function formatDate(date) {
    if (!date) return "Not specified";

    const parsed = new Date(date + "T00:00:00");

    if (Number.isNaN(parsed.getTime())) return "Not specified";

    return parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// OPEN FORM
function openProductForm() {
    productForm.reset();
    productId.value = "";

    productAvailability.value = "Available";

    formTitle.textContent = "Add New Product";

    saveButton.innerHTML =
        '<i class="fa-solid fa-plus"></i> Add Product';

    formPanel.hidden = false;

    formPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    productName.focus();
}


// CLOSE FORM
function closeProductForm() {
    formPanel.hidden = true;
    productForm.reset();
    productId.value = "";
}


// ADD OR UPDATE PRODUCT
productForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = productName.value.trim();
    const category = productCategory.value;
    const quantity = Number(productQuantity.value);
    const unit = productUnit.value;
    const price = Number(productPrice.value);
    const location = productLocation.value.trim();
    const farmer = farmerName.value.trim();
    const phone = farmerPhone.value.trim();
    const date = harvestDate.value;
    const availability = productAvailability.value;
    const description = productDescription.value.trim();

    // VALIDATION
    if (
        !name ||
        !category ||
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(price) ||
        price <= 0 ||
        !location ||
        !farmer ||
        !date
    ) {
        showToast("Please enter valid product information.");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showToast("Enter a valid 10-digit phone number.");
        return;
    }

    const editingId = productId.value
        ? Number(productId.value)
        : null;

    if (editingId !== null) {

        const index = products.findIndex(
            product => product.id === editingId
        );

        if (index === -1) {
            showToast("Product not found.");
            return;
        }

        products[index] = {
            ...products[index],
            name,
            category,
            quantity,
            unit,
            price,
            location,
            farmer,
            phone,
            harvestDate: date,
            availability,
            description,
            updatedAt: new Date().toISOString()
        };

        showToast("Product updated successfully!");

    } else {

        const newProduct = {
            id: products.length > 0
                ? Math.max(...products.map(product => Number(product.id) || 0)) + 1
                : 1,

            name,
            category,
            quantity,
            unit,
            price,
            location,
            farmer,
            phone,
            harvestDate: date,
            availability,
            description,
            createdAt: new Date().toISOString()
        };

        products.push(newProduct);

        showToast("Product added successfully!");
    }

    if (!saveProducts()) return;

    renderProducts();
    updateStatistics();
    closeProductForm();
});


// CREATE ELEMENT HELPER
function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


// RENDER PRODUCTS
function renderProducts() {

    productsGrid.innerHTML = "";

    const keyword = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedAvailability = availabilityFilter.value;

    const filteredProducts = products.filter(product => {

        const searchableText = [
            product.name,
            product.category,
            product.location,
            product.farmer
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(keyword);

        const matchesCategory =
            !selectedCategory ||
            product.category === selectedCategory;

        const matchesAvailability =
            !selectedAvailability ||
            product.availability === selectedAvailability;

        return (
            matchesSearch &&
            matchesCategory &&
            matchesAvailability
        );
    });

    emptyProducts.hidden = filteredProducts.length !== 0;

    filteredProducts.forEach(product => {

        const card = createElement("article", "product-card");

        const cardTop = createElement("div", "product-card-top");

        const category = createElement(
            "span",
            "product-category",
            product.category
        );

        const status = createElement(
            "span",
            "product-status",
            product.availability
        );

        status.classList.add(
            product.availability === "Available"
                ? "status-available"
                : product.availability === "Coming Soon"
                    ? "status-coming"
                    : "status-sold"
        );

        cardTop.append(category, status);

        const title = createElement("h3", "product-card-title", product.name);

        const price = createElement("div", "product-card-price");
        price.textContent =
            `NPR ${formatPrice(product.price)} / ${product.unit}`;

        const quantity = createElement("p", "product-card-info");
        quantity.innerHTML = '<i class="fa-solid fa-box"></i> ';
        quantity.append(
            document.createTextNode(
                `${formatPrice(product.quantity)} ${product.unit} available`
            )
        );

        const location = createElement("p", "product-card-info");
        location.innerHTML = '<i class="fa-solid fa-location-dot"></i> ';
        location.append(document.createTextNode(product.location));

        const farmer = createElement("p", "product-card-info");
        farmer.innerHTML = '<i class="fa-solid fa-user"></i> ';
        farmer.append(document.createTextNode(product.farmer));

        const harvest = createElement("p", "product-card-info");
        harvest.innerHTML = '<i class="fa-solid fa-calendar"></i> ';
        harvest.append(
            document.createTextNode(formatDate(product.harvestDate))
        );

        const actions = createElement("div", "product-card-actions");

        const detailsButton = createElement(
            "button",
            "product-details-btn",
            "View Details"
        );

        detailsButton.type = "button";
        detailsButton.addEventListener("click", () => {
            viewProductDetails(product.id);
        });

        const editButton = createElement(
            "button",
            "table-action edit-action"
        );

        editButton.type = "button";
        editButton.title = "Edit Product";
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';
        editButton.addEventListener("click", () => {
            editProduct(product.id);
        });

        const deleteButton = createElement(
            "button",
            "table-action delete-action"
        );

        deleteButton.type = "button";
        deleteButton.title = "Delete Product";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';
        deleteButton.addEventListener("click", () => {
            deleteProduct(product.id);
        });

        actions.append(detailsButton, editButton, deleteButton);

        card.append(
            cardTop,
            title,
            price,
            quantity,
            location,
            farmer,
            harvest,
            actions
        );

        productsGrid.appendChild(card);
    });
}


// EDIT PRODUCT
function editProduct(id) {

    const product = products.find(item => item.id === id);

    if (!product) {
        showToast("Product not found.");
        return;
    }

    productId.value = product.id;

    productName.value = product.name;
    productCategory.value = product.category;
    productQuantity.value = product.quantity;
    productUnit.value = product.unit;
    productPrice.value = product.price;
    productLocation.value = product.location;
    farmerName.value = product.farmer;
    farmerPhone.value = product.phone;
    harvestDate.value = product.harvestDate;
    productAvailability.value = product.availability;
    productDescription.value = product.description || "";

    formTitle.textContent = "Update Product";

    saveButton.innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Update Product';

    formPanel.hidden = false;

    formPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// DELETE PRODUCT
function deleteProduct(id) {

    const product = products.find(item => item.id === id);

    if (!product) {
        showToast("Product not found.");
        return;
    }

    const confirmation = confirm(
        `Are you sure you want to delete ${product.name}?`
    );

    if (!confirmation) return;

    const oldProducts = products;

    products = products.filter(item => item.id !== id);

    if (!saveProducts()) {
        products = oldProducts;
        return;
    }

    renderProducts();
    updateStatistics();

    showToast("Product deleted successfully!");
}


// VIEW PRODUCT DETAILS
function viewProductDetails(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const modal = document.getElementById("productModal");
    const modalBody = document.getElementById("productModalBody");

    modalBody.innerHTML = "";

    const title = createElement("h2", "modal-product-title", product.name);

    const category = createElement(
        "span",
        "product-category",
        product.category
    );

    const price = createElement(
        "h3",
        "modal-product-price",
        `NPR ${formatPrice(product.price)} / ${product.unit}`
    );

    const details = [
        ["Available Quantity", `${product.quantity} ${product.unit}`],
        ["Location", product.location],
        ["Farmer", product.farmer],
        ["Phone", product.phone],
        ["Harvest Date", formatDate(product.harvestDate)],
        ["Availability", product.availability],
        ["Description", product.description || "No description provided."]
    ];

    const detailList = createElement("div", "modal-detail-list");

    details.forEach(([label, value]) => {
        const item = createElement("div", "modal-detail-item");
        const labelElement = createElement("strong", "", label);
        const valueElement = createElement("span", "", value);

        item.append(labelElement, valueElement);
        detailList.appendChild(item);
    });

    const contactButton = createElement(
        "a",
        "contact-farmer-btn",
        "Contact Farmer"
    );

    contactButton.href = `tel:${product.phone}`;
    contactButton.innerHTML =
        '<i class="fa-solid fa-phone"></i> Contact Farmer';

    modalBody.append(
        title,
        category,
        price,
        detailList,
        contactButton
    );

    modal.hidden = false;
}


// CLOSE MODAL
function closeProductModal() {
    document.getElementById("productModal").hidden = true;
}


// UPDATE STATISTICS
function updateStatistics() {

    document.getElementById("totalProducts").textContent =
        products.length;

    const totalQuantity = products.reduce((total, product) => {
        return total + Number(product.quantity || 0);
    }, 0);

    document.getElementById("totalQuantity").textContent =
        formatPrice(totalQuantity);

    const locations = new Set(
        products.map(product =>
            String(product.location || "").toLowerCase().trim()
        ).filter(Boolean)
    );

    document.getElementById("totalProductLocations").textContent =
        locations.size;
}


// SEARCH AND FILTER EVENTS
searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
availabilityFilter.addEventListener("change", renderProducts);


// BUTTON EVENTS
document.getElementById("openProductForm")
    .addEventListener("click", openProductForm);

document.getElementById("closeProductForm")
    .addEventListener("click", closeProductForm);

document.getElementById("cancelProductForm")
    .addEventListener("click", closeProductForm);

document.getElementById("closeProductModal")
    .addEventListener("click", closeProductModal);

document.getElementById("productModal")
    .addEventListener("click", function(event) {
        if (event.target.id === "productModal") {
            closeProductModal();
        }
    });


// INITIAL LOAD
renderProducts();
updateStatistics();

console.log("KrishiConnect Marketplace loaded successfully!");
