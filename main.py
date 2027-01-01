from datetime import date    #package ho yo 
from utils.storage import database, save_data #module ho yo


# constants tuples ho yo

CROP_SEASONS = ("Monsoon", "Winter", "Summer", "All Season")

ORDER_STATUSES = ("placed", "confirmed", "delivered", "cancelled")


#function ho yo 

def get_text(message): #def vaneko define garnu ho
    while True:
        value = input(message).strip()

        if value:
            return value

        print("This field cannot be empty!")


def get_number(message):
    while True:
        try:
            value = float(input(message))

            if value > 0:
                return value

            print("Enter a number greater than 0.")

        except ValueError:
            print("Please enter a valid number.")


def get_id(records):
    if not records:
        return 1

    return max(record["id"] for record in records) + 1


def find_record(records, record_id):
    for record in records:
        if record["id"] == record_id:
            return record

    return None


def save():
    save_data()


# Ensure required database collections exist
for key in ("farmers", "crops", "buyers", "products", "orders"):
    database.setdefault(key, [])


# farmer management functions

def register_farmer():
    print("\n--- Register Farmer ---")

    farmer = {                                  # Dictionaries data types used and this is a nested dictionaries
        "id": get_id(database["farmers"]),
        "name": get_text("Farmer name: "),
        "phone": get_text("Phone number: "),
        "location": get_text("Location: "),
        "farm_area": get_number("Farm area (in acres): ")
    }

    database["farmers"].append(farmer)   #list ko method use gareko xu .append vanera
    save()

    print("Farmer registered successfully!")


def view_farmers():
    print("\n--- Farmers List ---")

    if not database["farmers"]:
        print("No farmers registered.")
        return

    for farmer in database["farmers"]:
        print(
            f"ID: {farmer['id']} | "         #using lists inside a sets
            f"Name: {farmer['name']} | "    
            f"Phone: {farmer['phone']} | "
            f"Location: {farmer['location']} | "
            f"Farm Area: {farmer['farm_area']} acres"
        )


def search_farmer():
    print("\n--- Search Farmer ---")

    keyword = get_text("Enter farmer name or phone: ").lower()

    found = False

    for farmer in database["farmers"]:
        if (keyword in farmer["name"].lower()
                or keyword in farmer["phone"].lower()):

            print(farmer)
            found = True

    if not found:
        print("Farmer not found.")


def update_farmer():
    view_farmers()

    if not database["farmers"]:
        return

    try:
        farmer_id = int(input("Enter farmer ID to update: "))
    except ValueError:
        print("Invalid ID.")
        return

    farmer = find_record(database["farmers"], farmer_id)

    if farmer is None:
        print("Farmer not found.")
        return

    farmer["name"] = get_text("New name: ")
    farmer["phone"] = get_text("New phone: ")
    farmer["location"] = get_text("New location: ")
    farmer["farm_area"] = get_number("New farm area: ")

    save()
    print("Farmer updated successfully!")


def delete_farmer():
    view_farmers()

    if not database["farmers"]:
        return

    try:
        farmer_id = int(input("Enter farmer ID to delete: "))
    except ValueError:
        print("Invalid ID.")
        return

    farmer = find_record(database["farmers"], farmer_id)

    if farmer is None:
        print("Farmer not found.")
        return

    database["farmers"].remove(farmer)
    save()

    print("Farmer deleted successfully!")


def farmer_menu():
    while True:
        print("\n--- Farmer Management ---")
        print("1. Register Farmer")
        print("2. View Farmers")
        print("3. Search Farmer")
        print("4. Update Farmer")
        print("5. Delete Farmer")
        print("6. Back")

        choice = input("Choose option: ")

        if choice == "1":
            register_farmer()
        elif choice == "2":
            view_farmers()
        elif choice == "3":
            search_farmer()
        elif choice == "4":
            update_farmer()
        elif choice == "5":
            delete_farmer()
        elif choice == "6":
            break
        else:
            print("Invalid choice!")


# crop management functions

def add_crop():
    print("\n--- Add Crop ---")

    view_farmers()

    if not database["farmers"]:
        print("Register a farmer first.")
        return

    try:
        farmer_id = int(input("Enter farmer ID: "))
    except ValueError:
        print("Invalid ID.")
        return

    farmer = find_record(database["farmers"], farmer_id)

    if farmer is None:
        print("Farmer not found.")
        return

    print("\nAvailable Seasons:")

    for index, season in enumerate(CROP_SEASONS, start=1):
        print(f"{index}. {season}")

    try:
        season_choice = int(input("Choose season: "))

        if season_choice < 1 or season_choice > len(CROP_SEASONS):
            print("Invalid season choice.")
            return

    except ValueError:
        print("Enter a valid number.")
        return

    season = CROP_SEASONS[season_choice - 1]

    crop = {
        "id": get_id(database["crops"]),
        "farmer_id": farmer_id,
        "crop_name": get_text("Crop name: "),
        "season": season,
        "area": get_number("Cultivated area (in acres): "),
        "planting_date": str(date.today())
    }

    database["crops"].append(crop)
    save()

    print("Crop added successfully!")


def view_crops():
    print("\n--- Crop Records ---")

    if not database["crops"]:
        print("No crop records found.")
        return

    for crop in database["crops"]:
        print(
            f"ID: {crop['id']} | "
            f"Farmer ID: {crop['farmer_id']} | "
            f"Crop: {crop['crop_name']} | "
            f"Season: {crop['season']} | "
            f"Area: {crop['area']} acres"
        )


def crop_menu():
    while True:
        print("\n--- Farm and Crop Management ---")
        print("1. Add Crop")
        print("2. View Crops")
        print("3. Back")

        choice = input("Choose option: ")

        if choice == "1":
            add_crop()
        elif choice == "2":
            view_crops()
        elif choice == "3":
            break
        else:
            print("Invalid choice!")


# buyer management functions

def register_buyer():
    print("\n--- Register Buyer ---")

    buyer = {
        "id": get_id(database["buyers"]),
        "name": get_text("Buyer name: "),
        "phone": get_text("Phone number: "),
        "location": get_text("Location: ")
    }

    database["buyers"].append(buyer)
    save()

    print("Buyer registered successfully!")


def view_buyers():
    print("\n--- Buyers List ---")

    if not database["buyers"]:
        print("No buyers registered.")
        return

    for buyer in database["buyers"]:
        print(
            f"ID: {buyer['id']} | "
            f"Name: {buyer['name']} | "
            f"Phone: {buyer['phone']} | "
            f"Location: {buyer['location']}"
        )


def buyer_menu():
    while True:
        print("\n--- Buyer Management ---")
        print("1. Register Buyer")
        print("2. View Buyers")
        print("3. Back")

        choice = input("Choose option: ")

        if choice == "1":
            register_buyer()
        elif choice == "2":
            view_buyers()
        elif choice == "3":
            break
        else:
            print("Invalid choice!")


# marketpalce functions

def add_product():
    print("\n--- Add Product ---")

    view_farmers()

    if not database["farmers"]:
        print("Register a farmer first.")
        return

    try:
        farmer_id = int(input("Enter farmer ID: "))
    except ValueError:
        print("Invalid ID.")
        return

    farmer = find_record(database["farmers"], farmer_id)

    if farmer is None:
        print("Farmer not found.")
        return

    product = {
        "id": get_id(database["products"]),
        "farmer_id": farmer_id,
        "name": get_text("Product name: "),
        "quantity": get_number("Available quantity (kg): "),
        "price": get_number("Price per kg: "),
        "location": farmer["location"]
    }

    database["products"].append(product)
    save()

    print("Product listed successfully!")


def view_products():
    print("\n--- Marketplace Products ---")

    if not database["products"]:
        print("No products available.")
        return

    for product in database["products"]:
        print(
            f"ID: {product['id']} | "
            f"Product: {product['name']} | "
            f"Quantity: {product['quantity']} kg | "
            f"Price: Rs. {product['price']}/kg | "
            f"Location: {product['location']}"
        )


def search_product():
    print("\n--- Search Product ---")

    keyword = get_text("Enter product name: ").lower()

    found = False

    for product in database["products"]:
        if keyword in product["name"].lower():
            print(product)
            found = True

    if not found:
        print("Product not found.")


def product_menu():
    while True:
        print("\n--- Marketplace ---")
        print("1. Add Product")
        print("2. View Products")
        print("3. Search Product")
        print("4. Back")

        choice = input("Choose option: ")

        if choice == "1":
            add_product()
        elif choice == "2":
            view_products()
        elif choice == "3":
            search_product()
        elif choice == "4":
            break
        else:
            print("Invalid choice!")


# order management functions

def place_order():
    print("\n--- Place Order ---")

    view_buyers()

    if not database["buyers"]:
        print("Register a buyer first.")
        return

    try:
        buyer_id = int(input("Enter buyer ID: "))
    except ValueError:
        print("Invalid ID.")
        return

    buyer = find_record(database["buyers"], buyer_id)

    if buyer is None:
        print("Buyer not found.")
        return

    view_products()

    if not database["products"]:
        return

    try:
        product_id = int(input("Enter product ID: "))
    except ValueError:
        print("Invalid ID.")
        return

    product = find_record(database["products"], product_id)

    if product is None:
        print("Product not found.")
        return

    quantity = get_number("Enter required quantity (kg): ")

    if quantity > product["quantity"]:
        print("Not enough stock available.")
        return

    total_price = quantity * product["price"]

    order = {
        "id": get_id(database["orders"]),
        "buyer_id": buyer_id,
        "product_id": product_id,
        "quantity": quantity,
        "total_price": total_price,
        "status": ORDER_STATUSES[0],
        "date": str(date.today())
    }

    product["quantity"] -= quantity

    database["orders"].append(order)
    save()

    print("Order placed successfully!")
    print("Total amount: Rs.", total_price)


def view_orders():
    print("\n--- Orders ---")

    if not database["orders"]:
        print("No orders found.")
        return

    for order in database["orders"]:
        print(
            f"Order ID: {order['id']} | "
            f"Buyer ID: {order['buyer_id']} | "
            f"Product ID: {order['product_id']} | "
            f"Quantity: {order['quantity']} kg | "
            f"Total: Rs. {order['total_price']} | "
            f"Status: {order['status']}"
        )


def update_order():
    view_orders()

    if not database["orders"]:
        return

    try:
        order_id = int(input("Enter order ID: "))
    except ValueError:
        print("Invalid ID.")
        return

    order = find_record(database["orders"], order_id)

    if order is None:
        print("Order not found.")
        return

    if order["status"] in ("delivered", "cancelled"):
        print("This order cannot be updated.")
        return

    print("\nAvailable Statuses:")

    for index, status in enumerate(ORDER_STATUSES, start=1):
        print(f"{index}. {status.title()}")

    try:
        choice = int(input("Choose new status: "))

        if choice < 1 or choice > len(ORDER_STATUSES):
            print("Invalid status choice.")
            return

    except ValueError:
        print("Enter a valid number.")
        return

    new_status = ORDER_STATUSES[choice - 1]

    if new_status == "cancelled":
        product = find_record(database["products"], order["product_id"])

        if product:
            product["quantity"] += order["quantity"]

    order["status"] = new_status

    save()

    print("Order status updated successfully!")


def order_menu():
    while True:
        print("\n--- Order Management ---")
        print("1. Place Order")
        print("2. View Orders")
        print("3. Update Order Status")
        print("4. Back")

        choice = input("Choose option: ")

        if choice == "1":
            place_order()
        elif choice == "2":
            view_orders()
        elif choice == "3":
            update_order()
        elif choice == "4":
            break
        else:
            print("Invalid choice!")


# sales management functions

def view_sales():
    print("\n--- Sales Records ---")

    delivered_orders = []

    for order in database["orders"]:
        if order["status"] == "delivered":
            delivered_orders.append(order)

    if not delivered_orders:
        print("No completed sales yet.")
        return

    total_sales = 0

    for order in delivered_orders:
        print(
            f"Order ID: {order['id']} | "
            f"Quantity: {order['quantity']} kg | "
            f"Amount: Rs. {order['total_price']}"
        )

        total_sales += order["total_price"]

    print("\nTotal Sales: Rs.", total_sales)


# Dashboard function ho yo

def dashboard():
    print("\n========== KRISHICONNECT DASHBOARD ==========")

    print("Total Farmers:", len(database["farmers"]))
    print("Total Buyers:", len(database["buyers"]))
    print("Total Crops:", len(database["crops"]))
    print("Total Products:", len(database["products"]))
    print("Total Orders:", len(database["orders"]))

    # Set: stores only unique crop names
    unique_crops = set()

    for crop in database["crops"]:
        unique_crops.add(crop["crop_name"].lower())

    print("\nUnique Crop Types:", len(unique_crops))
    print("Crop Names:", unique_crops)

    total_sales = 0

    for order in database["orders"]:
        if order["status"] == "delivered":
            total_sales += order["total_price"]

    print("\nCompleted Sales: Rs.", total_sales)

    print("==============================================")


# main menu function ho yo

def main():
    while True:
        print("\n")
        print("===================================")
        print("       KRISHICONNECT SYSTEM")
        print("===================================")

        print("1. Farmer Management")
        print("2. Farm and Crop Management")
        print("3. Marketplace")
        print("4. Buyer Management")
        print("5. Order Management")
        print("6. Sales Records")
        print("7. Dashboard")
        print("8. Exit")

        choice = input("\nChoose an option: ")

        if choice == "1":
            farmer_menu()

        elif choice == "2":
            crop_menu()

        elif choice == "3":
            product_menu()

        elif choice == "4":
            buyer_menu()

        elif choice == "5":
            order_menu()

        elif choice == "6":
            view_sales()

        elif choice == "7":
            dashboard()

        elif choice == "8":
            print("Thank you for using KrishiConnect!")
            break

        else:
            print("Invalid choice! Try again.")


# program ya bata stt hunxa

if __name__ == "__main__":
    main()