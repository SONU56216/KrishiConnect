
// ==========================================
// KRISHICONNECT - SETTINGS MANAGEMENT
// ==========================================

const SETTINGS_KEY = "krishiconnect_settings";

const DATA_KEYS = [
    "krishiconnect_farmers",
    "krishiconnect_buyers",
    "krishiconnect_products",
    "krishiconnect_crops",
    "krishiconnect_orders"
];

const DEFAULT_SETTINGS = {
    general: {
        appName: "KrishiConnect",
        description: "Unified Digital Agriculture Ecosystem for Nepal",
        logo: ""
    },

    profile: {
        name: "",
        email: "",
        phone: "",
        location: ""
    },

    region: {
        language: "English",
        currency: "NPR",
        timezone: "Asia/Kathmandu"
    },

    appearance: {
        darkMode: false,
        compactMode: false
    }
};


// ==========================================
// STORAGE
// ==========================================

function loadSettings() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(SETTINGS_KEY)
        );

        if (!saved || typeof saved !== "object") {
            return structuredClone(DEFAULT_SETTINGS);
        }

        return {
            general: { ...DEFAULT_SETTINGS.general, ...saved.general },
            profile: { ...DEFAULT_SETTINGS.profile, ...saved.profile },
            region: { ...DEFAULT_SETTINGS.region, ...saved.region },
            appearance: {
                ...DEFAULT_SETTINGS.appearance,
                ...saved.appearance
            }
        };

    } catch (error) {
        console.error("Settings loading error:", error);
        return structuredClone(DEFAULT_SETTINGS);
    }
}

let settings = loadSettings();

function saveSettings() {
    try {
        localStorage.setItem(
            SETTINGS_KEY,
            JSON.stringify(settings)
        );

        return true;

    } catch (error) {
        console.error("Settings saving error:", error);
        showToast("Could not save settings.");
        return false;
    }
}


// ==========================================
// TOAST
// ==========================================

let toastTimer;

function showToast(message) {
    const toast = document.getElementById("settingsToast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// ==========================================
// SETTINGS NAVIGATION
// ==========================================

const navButtons = document.querySelectorAll(".settings-nav");
const panels = document.querySelectorAll(".settings-panel");

navButtons.forEach(button => {

    button.addEventListener("click", () => {

        navButtons.forEach(item => item.classList.remove("active"));
        panels.forEach(panel => panel.classList.remove("active"));

        button.classList.add("active");

        const target = document.getElementById(button.dataset.target);

        if (target) {
            target.classList.add("active");
        }
    });
});


// ==========================================
// LOAD FORM VALUES
// ==========================================

function loadFormValues() {

    document.getElementById("appName").value =
        settings.general.appName;

    document.getElementById("appDescription").value =
        settings.general.description;

    document.getElementById("appLogo").value =
        settings.general.logo;

    document.getElementById("adminName").value =
        settings.profile.name;

    document.getElementById("adminEmail").value =
        settings.profile.email;

    document.getElementById("adminPhone").value =
        settings.profile.phone;

    document.getElementById("adminLocation").value =
        settings.profile.location;

    document.getElementById("appLanguage").value =
        settings.region.language;

    document.getElementById("appCurrency").value =
        settings.region.currency;

    document.getElementById("appTimezone").value =
        settings.region.timezone;

    document.getElementById("darkModeToggle").checked =
        settings.appearance.darkMode;

    document.getElementById("compactModeToggle").checked =
        settings.appearance.compactMode;

    applyAppearance();
}


// ==========================================
// GENERAL SETTINGS
// ==========================================

document.getElementById("generalForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        settings.general = {
            appName: document.getElementById("appName").value.trim(),
            description: document.getElementById("appDescription").value.trim(),
            logo: document.getElementById("appLogo").value.trim()
        };

        if (!settings.general.appName) {
            showToast("Application name is required.");
            return;
        }

        if (!saveSettings()) return;

        showToast("General settings saved.");
    });


// ==========================================
// ADMIN PROFILE
// ==========================================

document.getElementById("profileForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        settings.profile = {
            name: document.getElementById("adminName").value.trim(),
            email: document.getElementById("adminEmail").value.trim(),
            phone: document.getElementById("adminPhone").value.trim(),
            location: document.getElementById("adminLocation").value.trim()
        };

        if (!settings.profile.name) {
            showToast("Admin name is required.");
            return;
        }

        if (
            settings.profile.phone &&
            !/^[0-9]{10}$/.test(settings.profile.phone)
        ) {
            showToast("Enter a valid 10-digit phone number.");
            return;
        }

        if (!saveSettings()) return;

        showToast("Admin profile saved.");
    });


// ==========================================
// LANGUAGE AND REGION
// ==========================================

document.getElementById("regionForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        settings.region = {
            language: document.getElementById("appLanguage").value,
            currency: document.getElementById("appCurrency").value,
            timezone: document.getElementById("appTimezone").value
        };

        if (!saveSettings()) return;

        showToast("Language and region preferences saved.");
    });


// ==========================================
// APPEARANCE
// ==========================================

function applyAppearance() {

    document.body.classList.toggle(
        "settings-dark",
        settings.appearance.darkMode
    );

    document.body.classList.toggle(
        "settings-compact",
        settings.appearance.compactMode
    );
}

document.getElementById("saveAppearance")
    .addEventListener("click", () => {

        settings.appearance = {
            darkMode: document.getElementById("darkModeToggle").checked,
            compactMode: document.getElementById("compactModeToggle").checked
        };

        if (!saveSettings()) return;

        applyAppearance();
        showToast("Appearance settings saved.");
    });


// ==========================================
// BACKUP EXPORT
// ==========================================

function exportBackup() {

    const backup = {
        application: "KrishiConnect",
        version: "1.0.0",
        exportedAt: new Date().toISOString(),
        settings,
        data: {}
    };

    try {
        DATA_KEYS.forEach(key => {

            const value = localStorage.getItem(key);

            backup.data[key] = value
                ? JSON.parse(value)
                : [];

        });

        const blob = new Blob(
            [JSON.stringify(backup, null, 4)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `krishiconnect-backup-${new Date()
            .toISOString()
            .slice(0, 10)}.json`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        showToast("Backup exported successfully.");

    } catch (error) {
        console.error("Backup export error:", error);
        showToast("Could not export backup.");
    }
}

document.getElementById("exportBackup")
    .addEventListener("click", exportBackup);


// ==========================================
// BACKUP IMPORT
// ==========================================

const backupFile = document.getElementById("backupFile");

document.getElementById("importBackup")
    .addEventListener("click", () => {
        backupFile.click();
    });

function validateBackup(backup) {

    if (
        !backup ||
        backup.application !== "KrishiConnect" ||
        !backup.data ||
        typeof backup.data !== "object"
    ) {
        return false;
    }

    return DATA_KEYS.every(key =>
        Array.isArray(backup.data[key])
    );
}

backupFile.addEventListener("change", async () => {

    const file = backupFile.files[0];

    if (!file) return;

    try {

        const content = await file.text();
        const backup = JSON.parse(content);

        if (!validateBackup(backup)) {
            showToast("Invalid KrishiConnect backup file.");
            return;
        }

        const confirmed = confirm(
            "Importing this backup will replace your current application data. Continue?"
        );

        if (!confirmed) return;

        const previousData = {};

        [...DATA_KEYS, SETTINGS_KEY].forEach(key => {
            previousData[key] = localStorage.getItem(key);
        });

        try {

            DATA_KEYS.forEach(key => {
                localStorage.setItem(
                    key,
                    JSON.stringify(backup.data[key])
                );
            });

            if (backup.settings) {
                localStorage.setItem(
                    SETTINGS_KEY,
                    JSON.stringify(backup.settings)
                );
            }

        } catch (error) {

            // Roll back if import fails.
            Object.entries(previousData).forEach(([key, value]) => {

                if (value === null) {
                    localStorage.removeItem(key);
                } else {
                    localStorage.setItem(key, value);
                }

            });

            throw error;
        }

        showToast("Backup restored. Reloading...");

        setTimeout(() => {
            window.location.reload();
        }, 1000);

    } catch (error) {
        console.error("Backup import error:", error);
        showToast("Could not read or restore this backup.");
    } finally {
        backupFile.value = "";
    }
});


// ==========================================
// RESET APPLICATION DATA
// ==========================================

document.getElementById("resetData")
    .addEventListener("click", () => {

        const confirmed = confirm(
            "WARNING: This will permanently delete all Farmers, Buyers, Products, Crops and Orders from this browser. Export a backup first. Continue?"
        );

        if (!confirmed) return;

        const secondConfirmation = prompt(
            'Type DELETE to confirm data reset.'
        );

        if (secondConfirmation !== "DELETE") {
            showToast("Data reset cancelled.");
            return;
        }

        const previousData = {};

        DATA_KEYS.forEach(key => {
            previousData[key] = localStorage.getItem(key);
        });

        try {

            DATA_KEYS.forEach(key => {
                localStorage.removeItem(key);
            });

            showToast("Application data reset. Reloading...");

            setTimeout(() => {
                window.location.reload();
            }, 1000);

        } catch (error) {

            Object.entries(previousData).forEach(([key, value]) => {

                if (value !== null) {
                    localStorage.setItem(key, value);
                }

            });

            console.error("Reset error:", error);
            showToast("Could not reset application data.");
        }
    });


// ==========================================
// INITIALIZE
// ==========================================

loadFormValues();

console.log("KrishiConnect Settings loaded successfully!");
