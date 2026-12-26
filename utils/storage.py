
import json
from pathlib import Path

# Database file location
DATA_FILE = Path(__file__).resolve().parent.parent / "krishiconnect_data.json"


# Load database
def load_data():

    if not DATA_FILE.exists():

        return {
            "farmers": [],
            "crops": [],
            "products": [],
            "buyers": [],
            "orders": []
        }

    try:

        with open(DATA_FILE, "r", encoding="utf-8") as file:
            return json.load(file)

    except (json.JSONDecodeError, OSError):

        print("Database loading error.")

        return {
            "farmers": [],
            "crops": [],
            "products": [],
            "buyers": [],
            "orders": []
        }


# Save database
def save_data():

    with open(DATA_FILE, "w", encoding="utf-8") as file:

        json.dump(
            database,
            file,
            indent=4,
            ensure_ascii=False
        )


# Database variable
database = load_data()
