
// KRISHICONNECT FARMER MANAGEMENT

const STORAGE_KEY = "krishiconnect_farmers";

// HTML ELEMENTS
const farmerForm = document.getElementById("farmerForm");
const formPanel = document.getElementById("farmerFormPanel");
const tableBody = document.getElementById("farmersTableBody");
const emptyMessage = document.getElementById("emptyFarmers");

const farmerId = document.getElementById("farmerId");
const farmerName = document.getElementById("farmerName");
const farmerPhone = document.getElementById("farmerPhone");
const farmerLocation = document.getElementById("farmerLocation");
const farmerArea = document.getElementById("farmerArea");

const searchInput = document.getElementById("searchFarmer");
const formTitle = document.getElementById("formTitle");
const saveButton = document.getElementById("saveButton");

const toast = document.getElementById("toast");


// LOAD FARMERS FROM LOCAL STORAGE
function loadFarmers() {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
        return [];
    }

    try {
        const farmers = JSON.parse(savedData);
        return Array.isArray(farmers) ? farmers : [];
    } catch (error) {
        console.error("Could not load farmer data:", error);
        return [];
    }
}

let farmers = loadFarmers();


// SAVE FARMERS
function saveFarmers() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(farmers));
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
function openForm() {
    farmerForm.reset();
    farmerId.value = "";

    formTitle.textContent = "Register New Farmer";
    saveButton.innerHTML =
        '<i class="fa-solid fa-user-plus"></i> Register Farmer';

    formPanel.hidden = false;
    farmerName.focus();

    formPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// CLOSE FORM
function closeForm() {
    formPanel.hidden = true;
    farmerForm.reset();
}


// ADD OR UPDATE FARMER
farmerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = farmerName.value.trim();
    const phone = farmerPhone.value.trim();
    const location = farmerLocation.value.trim();
    const area = Number(farmerArea.value);

    if (!name || !phone || !location || !Number.isFinite(area) || area <= 0) {
        showToast("Please enter valid farmer information.");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showToast("Enter a valid 10-digit phone number.");
        return;
    }

    // CHECK DUPLICATE PHONE
    const duplicate = farmers.find(farmer =>
        farmer.phone === phone &&
        farmer.id !== Number(farmerId.value)
    );

    if (duplicate) {
        showToast("This phone number is already registered.");
        return;
    }

    if (farmerId.value) {

        // UPDATE FARMER
        const id = Number(farmerId.value);

        farmers = farmers.map(farmer => {
            if (farmer.id === id) {
                return {
                    ...farmer,
                    name,
                    phone,
                    location,
                    farm_area: area
                };
            }

            return farmer;
        });

        showToast("Farmer updated successfully!");

    } else {

        // REGISTER FARMER
        const newFarmer = {
            id: farmers.length > 0
                ? Math.max(...farmers.map(farmer => farmer.id)) + 1
                : 1,

            name,
            phone,
            location,
            farm_area: area
        };

        farmers.push(newFarmer);

        showToast("Farmer registered successfully!");
    }

    saveFarmers();
    renderFarmers();
    updateStatistics();
    closeForm();
});


// DISPLAY FARMERS
function renderFarmers(search = "") {

    tableBody.innerHTML = "";

    const keyword = search.toLowerCase().trim();

    const filteredFarmers = farmers.filter(farmer => {
        return (
            farmer.name.toLowerCase().includes(keyword) ||
            farmer.phone.includes(keyword) ||
            farmer.location.toLowerCase().includes(keyword)
        );
    });

    if (filteredFarmers.length === 0) {
        emptyMessage.hidden = false;
    } else {
        emptyMessage.hidden = true;
    }

    filteredFarmers.forEach(farmer => {

        const row = document.createElement("tr");

        const values = [
            `#${farmer.id}`,
            farmer.name,
            farmer.phone,
            farmer.location,
            `${farmer.farm_area} acres`
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "table-action edit-action";
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';
        editButton.title = "Edit Farmer";
        editButton.addEventListener("click", () => editFarmer(farmer.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "table-action delete-action";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';
        deleteButton.title = "Delete Farmer";
        deleteButton.addEventListener("click", () => deleteFarmer(farmer.id));

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        tableBody.appendChild(row);
    });
}


// EDIT FARMER
function editFarmer(id) {

    const farmer = farmers.find(item => item.id === id);

    if (!farmer) {
        showToast("Farmer not found.");
        return;
    }

    farmerId.value = farmer.id;
    farmerName.value = farmer.name;
    farmerPhone.value = farmer.phone;
    farmerLocation.value = farmer.location;
    farmerArea.value = farmer.farm_area;

    formTitle.textContent = "Update Farmer Information";

    saveButton.innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Update Farmer';

    formPanel.hidden = false;

    formPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// DELETE FARMER
function deleteFarmer(id) {

    const farmer = farmers.find(item => item.id === id);

    if (!farmer) {
        showToast("Farmer not found.");
        return;
    }

    const confirmation = confirm(
        `Are you sure you want to delete ${farmer.name}?`
    );

    if (!confirmation) {
        return;
    }

    farmers = farmers.filter(item => item.id !== id);

    saveFarmers();
    renderFarmers(searchInput.value);
    updateStatistics();

    showToast("Farmer deleted successfully!");
}


// SEARCH FARMER
searchInput.addEventListener("input", function() {
    renderFarmers(searchInput.value);
});


// UPDATE STATISTICS
function updateStatistics() {

    document.getElementById("totalFarmers").textContent =
        farmers.length;

    const locations = new Set(
        farmers.map(farmer => farmer.location.toLowerCase())
    );

    document.getElementById("totalLocations").textContent =
        locations.size;

    const totalArea = farmers.reduce(
        (total, farmer) => total + Number(farmer.farm_area),
        0
    );

    document.getElementById("totalArea").textContent =
        totalArea.toFixed(2) + " acres";
}


// BUTTON EVENTS
document.getElementById("openFormButton")
    .addEventListener("click", openForm);

document.getElementById("closeFormButton")
    .addEventListener("click", closeForm);

document.getElementById("cancelButton")
    .addEventListener("click", closeForm);


// INITIAL LOAD
renderFarmers();
updateStatistics();

console.log("KrishiConnect Farmers Management loaded!");
