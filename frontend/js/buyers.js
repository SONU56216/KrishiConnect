
// =====================================
// KRISHICONNECT - BUYERS MANAGEMENT
// =====================================

const STORAGE_KEY = "krishiconnect_buyers";

// HTML ELEMENTS

const buyerForm = document.getElementById("buyerForm");
const formPanel = document.getElementById("buyerFormPanel");
const tableBody = document.getElementById("buyersTableBody");
const emptyMessage = document.getElementById("emptyBuyers");

const buyerId = document.getElementById("buyerId");
const buyerName = document.getElementById("buyerName");
const buyerPhone = document.getElementById("buyerPhone");
const buyerLocation = document.getElementById("buyerLocation");
const buyerBusiness = document.getElementById("buyerBusiness");

const searchInput = document.getElementById("searchBuyer");
const formTitle = document.getElementById("buyerFormTitle");
const saveButton = document.getElementById("saveBuyer");
const toast = document.getElementById("buyerToast");


// LOAD BUYERS

function loadBuyers() {

    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
        return [];
    }

    try {
        const buyers = JSON.parse(savedData);

        return Array.isArray(buyers) ? buyers : [];

    } catch (error) {
        console.error("Buyer data loading error:", error);
        return [];
    }
}

let buyers = loadBuyers();


// SAVE BUYERS

function saveBuyers() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(buyers)
    );

}


// SHOW MESSAGE

function showToast(message) {

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);

}


// OPEN FORM

function openBuyerForm() {

    buyerForm.reset();
    buyerId.value = "";

    formTitle.textContent = "Register New Buyer";

    saveButton.innerHTML =
        '<i class="fa-solid fa-user-plus"></i> Register Buyer';

    formPanel.hidden = false;

    formPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    buyerName.focus();

}


// CLOSE FORM

function closeBuyerForm() {

    formPanel.hidden = true;
    buyerForm.reset();

}


// REGISTER OR UPDATE BUYER

buyerForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = buyerName.value.trim();
    const phone = buyerPhone.value.trim();
    const location = buyerLocation.value.trim();
    const business = buyerBusiness.value;

    if (!name || !phone || !location || !business) {
        showToast("Please fill all required fields.");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showToast("Enter a valid 10-digit phone number.");
        return;
    }


    // CHECK DUPLICATE PHONE

    const duplicate = buyers.find(buyer =>
        buyer.phone === phone &&
        buyer.id !== Number(buyerId.value)
    );

    if (duplicate) {
        showToast("This phone number is already registered.");
        return;
    }


    if (buyerId.value) {

        // UPDATE BUYER

        const id = Number(buyerId.value);

        buyers = buyers.map(buyer => {

            if (buyer.id === id) {

                return {
                    ...buyer,
                    name,
                    phone,
                    location,
                    business
                };

            }

            return buyer;

        });

        showToast("Buyer updated successfully!");

    } else {

        // CREATE NEW BUYER

        const newBuyer = {

            id: buyers.length > 0
                ? Math.max(...buyers.map(buyer => buyer.id)) + 1
                : 1,

            name,
            phone,
            location,
            business

        };

        buyers.push(newBuyer);

        showToast("Buyer registered successfully!");

    }


    saveBuyers();

    renderBuyers();
    updateStatistics();

    closeBuyerForm();

});


// DISPLAY BUYERS

function renderBuyers(search = "") {

    tableBody.innerHTML = "";

    const keyword = search.toLowerCase().trim();

    const filteredBuyers = buyers.filter(buyer => {

        return (

            buyer.name.toLowerCase().includes(keyword) ||

            buyer.phone.includes(keyword) ||

            buyer.location.toLowerCase().includes(keyword) ||

            buyer.business.toLowerCase().includes(keyword)

        );

    });


    emptyMessage.hidden = filteredBuyers.length !== 0;


    filteredBuyers.forEach(buyer => {

        const row = document.createElement("tr");

        const values = [

            `#${buyer.id}`,
            buyer.name,
            buyer.phone,
            buyer.location,
            buyer.business

        ];


        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        // ACTION BUTTONS

        const actionCell = document.createElement("td");


        const editButton = document.createElement("button");

        editButton.className = "table-action edit-action";

        editButton.innerHTML =
            '<i class="fa-solid fa-pen"></i>';

        editButton.title = "Edit Buyer";

        editButton.addEventListener("click", () => {
            editBuyer(buyer.id);
        });


        const deleteButton = document.createElement("button");

        deleteButton.className = "table-action delete-action";

        deleteButton.innerHTML =
            '<i class="fa-solid fa-trash"></i>';

        deleteButton.title = "Delete Buyer";

        deleteButton.addEventListener("click", () => {
            deleteBuyer(buyer.id);
        });


        actionCell.append(editButton, deleteButton);

        row.appendChild(actionCell);

        tableBody.appendChild(row);

    });

}


// EDIT BUYER

function editBuyer(id) {

    const buyer = buyers.find(item => item.id === id);

    if (!buyer) {
        showToast("Buyer not found.");
        return;
    }


    buyerId.value = buyer.id;

    buyerName.value = buyer.name;

    buyerPhone.value = buyer.phone;

    buyerLocation.value = buyer.location;

    buyerBusiness.value = buyer.business;


    formTitle.textContent = "Update Buyer Information";

    saveButton.innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Update Buyer';


    formPanel.hidden = false;

    formPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// DELETE BUYER

function deleteBuyer(id) {

    const buyer = buyers.find(item => item.id === id);

    if (!buyer) {
        showToast("Buyer not found.");
        return;
    }


    const confirmation = confirm(
        `Are you sure you want to delete ${buyer.name}?`
    );

    if (!confirmation) {
        return;
    }


    buyers = buyers.filter(item => item.id !== id);


    saveBuyers();

    renderBuyers(searchInput.value);

    updateStatistics();

    showToast("Buyer deleted successfully!");

}


// SEARCH BUYER

searchInput.addEventListener("input", function() {

    renderBuyers(searchInput.value);

});


// UPDATE STATISTICS

function updateStatistics() {

    // TOTAL BUYERS

    document.getElementById("totalBuyers").textContent =
        buyers.length;


    // UNIQUE LOCATIONS

    const locations = new Set(
        buyers.map(buyer => buyer.location.toLowerCase())
    );

    document.getElementById("buyerLocations").textContent =
        locations.size;


    // UNIQUE BUSINESS TYPES

    const businessTypes = new Set(
        buyers.map(buyer => buyer.business)
    );

    document.getElementById("businessTypes").textContent =
        businessTypes.size;

}


// BUTTON EVENTS

document.getElementById("openBuyerForm")
    .addEventListener("click", openBuyerForm);

document.getElementById("closeBuyerForm")
    .addEventListener("click", closeBuyerForm);

document.getElementById("cancelBuyer")
    .addEventListener("click", closeBuyerForm);


// INITIALIZE APPLICATION

renderBuyers();

updateStatistics();

console.log("KrishiConnect Buyers Management loaded!");
