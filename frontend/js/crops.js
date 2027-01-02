
// ==========================================
// KRISHICONNECT - CROP MANAGEMENT
// ==========================================

const STORAGE_KEY = "krishiconnect_crops";

// DOM ELEMENTS
const cropForm = document.getElementById("cropForm");
const formPanel = document.getElementById("cropFormPanel");
const tableBody = document.getElementById("cropsTableBody");
const emptyMessage = document.getElementById("emptyCrops");

const cropId = document.getElementById("cropId");
const cropName = document.getElementById("cropName");
const cropVariety = document.getElementById("cropVariety");
const cropFarmer = document.getElementById("cropFarmer");
const cropLocation = document.getElementById("cropLocation");
const cropArea = document.getElementById("cropArea");
const cropSeason = document.getElementById("cropSeason");
const plantingDate = document.getElementById("plantingDate");
const harvestDate = document.getElementById("harvestDate");
const cropIrrigation = document.getElementById("cropIrrigation");
const cropStatus = document.getElementById("cropStatus");
const cropNotes = document.getElementById("cropNotes");

const searchInput = document.getElementById("searchCrop");
const statusFilter = document.getElementById("filterCropStatus");

const formTitle = document.getElementById("cropFormTitle");
const saveButton = document.getElementById("saveCropButton");
const toast = document.getElementById("cropToast");


// ==========================================
// LOAD CROPS
// ==========================================

function loadCrops() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) return [];

        const data = JSON.parse(savedData);

        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error("Could not load crop data:", error);
        return [];
    }
}

let crops = loadCrops();


// ==========================================
// SAVE CROPS
// ==========================================

function saveCrops() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(crops));
        return true;

    } catch (error) {
        console.error("Could not save crops:", error);
        showToast("Storage error. Crop could not be saved.");
        return false;
    }
}


// ==========================================
// TOAST MESSAGE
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
// DATE FORMAT
// ==========================================

function formatDate(date) {
    if (!date) return "-";

    const parsed = new Date(date + "T00:00:00");

    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// ==========================================
// CREATE SAFE TABLE CELL
// ==========================================

function createCell(text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    return cell;
}


// ==========================================
// OPEN FORM
// ==========================================

function openCropForm() {
    cropForm.reset();
    cropId.value = "";

    cropStatus.value = "Planned";

    formTitle.textContent = "Add New Crop";

    saveButton.innerHTML =
        '<i class="fa-solid fa-plus"></i> Add Crop';

    formPanel.hidden = false;

    formPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    cropName.focus();
}


// ==========================================
// CLOSE FORM
// ==========================================

function closeCropForm() {
    formPanel.hidden = true;
    cropForm.reset();
    cropId.value = "";
}


// ==========================================
// ADD / UPDATE CROP
// ==========================================

cropForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = cropName.value;
    const variety = cropVariety.value.trim();
    const farmer = cropFarmer.value.trim();
    const location = cropLocation.value.trim();
    const area = Number(cropArea.value);
    const season = cropSeason.value;
    const planted = plantingDate.value;
    const harvest = harvestDate.value;
    const irrigation = cropIrrigation.value;
    const status = cropStatus.value;
    const notes = cropNotes.value.trim();

    // VALIDATION
    if (
        !name ||
        !farmer ||
        !location ||
        !Number.isFinite(area) ||
        area <= 0 ||
        !season ||
        !planted ||
        !harvest ||
        !status
    ) {
        showToast("Please enter valid crop information.");
        return;
    }

    if (harvest < planted) {
        showToast("Harvest date cannot be before planting date.");
        return;
    }

    const editingId = cropId.value
        ? Number(cropId.value)
        : null;

    const oldCrops = [...crops];

    if (editingId !== null) {

        const index = crops.findIndex(crop => crop.id === editingId);

        if (index === -1) {
            showToast("Crop record not found.");
            return;
        }

        crops[index] = {
            ...crops[index],
            name,
            variety,
            farmer,
            location,
            area,
            season,
            plantingDate: planted,
            harvestDate: harvest,
            irrigation,
            status,
            notes,
            updatedAt: new Date().toISOString()
        };

    } else {

        const newId = crops.length > 0
            ? Math.max(...crops.map(crop => Number(crop.id) || 0)) + 1
            : 1;

        const newCrop = {
            id: newId,
            name,
            variety,
            farmer,
            location,
            area,
            season,
            plantingDate: planted,
            harvestDate: harvest,
            irrigation,
            status,
            notes,
            createdAt: new Date().toISOString()
        };

        crops.push(newCrop);
    }

    if (!saveCrops()) {
        crops = oldCrops;
        return;
    }

    renderCrops();
    updateStatistics();
    closeCropForm();

    showToast(
        editingId !== null
            ? "Crop updated successfully!"
            : "Crop added successfully!"
    );
});


// ==========================================
// RENDER CROPS
// ==========================================

function renderCrops() {

    tableBody.innerHTML = "";

    const keyword = searchInput.value.toLowerCase().trim();
    const selectedStatus = statusFilter.value;

    const filteredCrops = crops.filter(crop => {

        const searchableText = [
            crop.name,
            crop.variety,
            crop.farmer,
            crop.location,
            crop.season
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(keyword);

        const matchesStatus =
            !selectedStatus || crop.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    emptyMessage.hidden = filteredCrops.length > 0;

    filteredCrops.forEach(crop => {

        const row = document.createElement("tr");

        row.appendChild(createCell(String(crop.id)));
        row.appendChild(createCell(crop.name));
        row.appendChild(createCell(crop.farmer));
        row.appendChild(createCell(crop.location));
        row.appendChild(createCell(`${crop.area} acres`));
        row.appendChild(createCell(formatDate(crop.plantingDate)));
        row.appendChild(createCell(formatDate(crop.harvestDate)));

        // STATUS BADGE
        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className = "crop-status-badge";
        statusBadge.textContent = crop.status;

        const statusClasses = {
            "Planned": "crop-planned",
            "Growing": "crop-growing",
            "Ready to Harvest": "crop-ready",
            "Harvested": "crop-harvested",
            "Failed": "crop-failed"
        };

        statusBadge.classList.add(
            statusClasses[crop.status] || "crop-planned"
        );

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        // ACTION BUTTONS
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "table-action edit-action";
        editButton.title = "Edit Crop";
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';

        editButton.addEventListener("click", () => {
            editCrop(crop.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "table-action delete-action";
        deleteButton.title = "Delete Crop";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';

        deleteButton.addEventListener("click", () => {
            deleteCrop(crop.id);
        });

        const detailsButton = document.createElement("button");
        detailsButton.type = "button";
        detailsButton.className = "table-action crop-details-action";
        detailsButton.title = "View Details";
        detailsButton.innerHTML = '<i class="fa-solid fa-eye"></i>';

        detailsButton.addEventListener("click", () => {
            viewCropDetails(crop.id);
        });

        actionCell.append(detailsButton, editButton, deleteButton);
        row.appendChild(actionCell);

        tableBody.appendChild(row);
    });
}


// ==========================================
// EDIT CROP
// ==========================================

function editCrop(id) {

    const crop = crops.find(item => item.id === id);

    if (!crop) {
        showToast("Crop record not found.");
        return;
    }

    cropId.value = crop.id;

    cropName.value = crop.name;
    cropVariety.value = crop.variety || "";
    cropFarmer.value = crop.farmer;
    cropLocation.value = crop.location;
    cropArea.value = crop.area;
    cropSeason.value = crop.season;
    plantingDate.value = crop.plantingDate;
    harvestDate.value = crop.harvestDate;
    cropIrrigation.value = crop.irrigation;
    cropStatus.value = crop.status;
    cropNotes.value = crop.notes || "";

    formTitle.textContent = "Update Crop";

    saveButton.innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Update Crop';

    formPanel.hidden = false;

    formPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ==========================================
// DELETE CROP
// ==========================================

function deleteCrop(id) {

    const crop = crops.find(item => item.id === id);

    if (!crop) return;

    const confirmation = confirm(
        `Are you sure you want to delete ${crop.name}?`
    );

    if (!confirmation) return;

    const oldCrops = crops;

    crops = crops.filter(item => item.id !== id);

    if (!saveCrops()) {
        crops = oldCrops;
        return;
    }

    renderCrops();
    updateStatistics();

    showToast("Crop deleted successfully!");
}


// ==========================================
// VIEW CROP DETAILS
// ==========================================

function viewCropDetails(id) {

    const crop = crops.find(item => item.id === id);

    if (!crop) return;

    const details = [
        `Crop: ${crop.name}`,
        `Variety: ${crop.variety || "Not specified"}`,
        `Farmer: ${crop.farmer}`,
        `Location: ${crop.location}`,
        `Area: ${crop.area} acres`,
        `Season: ${crop.season}`,
        `Planting Date: ${formatDate(crop.plantingDate)}`,
        `Expected Harvest: ${formatDate(crop.harvestDate)}`,
        `Irrigation: ${crop.irrigation}`,
        `Status: ${crop.status}`,
        `Notes: ${crop.notes || "None"}`
    ];

    alert(details.join("\n"));
}


// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateStatistics() {

    document.getElementById("totalCrops").textContent =
        crops.length;

    const active = crops.filter(crop =>
        crop.status === "Growing"
    ).length;

    document.getElementById("activeCrops").textContent = active;

    const totalArea = crops.reduce((total, crop) => {
        return total + Number(crop.area || 0);
    }, 0);

    document.getElementById("totalCropArea").textContent =
        `${totalArea.toLocaleString("en-IN", {
            maximumFractionDigits: 2
        })} acres`;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = crops.filter(crop => {

        if (
            crop.status === "Harvested" ||
            crop.status === "Failed"
        ) {
            return false;
        }

        const date = new Date(crop.harvestDate + "T00:00:00");

        return (
            !Number.isNaN(date.getTime()) &&
            date >= today
        );
    }).length;

    document.getElementById("upcomingHarvests").textContent =
        upcoming;
}


// ==========================================
// SEARCH AND FILTER
// ==========================================

searchInput.addEventListener("input", renderCrops);
statusFilter.addEventListener("change", renderCrops);


// ==========================================
// BUTTON EVENTS
// ==========================================

document.getElementById("openCropForm")
    .addEventListener("click", openCropForm);

document.getElementById("closeCropForm")
    .addEventListener("click", closeCropForm);

document.getElementById("cancelCropForm")
    .addEventListener("click", closeCropForm);


// ==========================================
// INITIALIZE
// ==========================================

renderCrops();
updateStatistics();

console.log("KrishiConnect Crop Management loaded successfully!");
