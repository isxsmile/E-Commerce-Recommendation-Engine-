import json
import random
import os

categories = {
    "Electronics": {
        "brands": ["Sony", "Samsung", "Apple", "Dell", "Logitech"],
        "tags": ["wireless", "smart", "4k", "portable", "gaming", "noise-cancelling"],
        "items": [
            ("Wireless Earbuds", "High quality noise-cancelling wireless earbuds with 24h battery life."),
            ("4K Monitor", "27 inch 4K UHD monitor with HDR support and thin bezels."),
            ("Gaming Mouse", "Ergonomic gaming mouse with customizable RGB lighting and 16000 DPI."),
            ("Smart Watch", "Fitness tracker with heart rate monitor, sleep tracking, and waterproof design."),
            ("Mechanical Keyboard", "Tenkeyless mechanical keyboard with tactile switches and backlighting.")
        ]
    },
    "Clothing": {
        "brands": ["Nike", "Adidas", "Levi's", "Zara", "H&M"],
        "tags": ["casual", "formal", "athletic", "summer", "winter", "cotton"],
        "items": [
            ("Running Shoes", "Lightweight athletic shoes designed for marathon running and daily jogs."),
            ("Denim Jacket", "Classic vintage wash denim jacket with button closure."),
            ("Cotton T-Shirt", "Breathable 100% cotton casual t-shirt for everyday wear."),
            ("Winter Coat", "Insulated waterproof winter jacket with faux fur hood."),
            ("Yoga Pants", "High-waisted stretchy leggings perfect for yoga and workouts.")
        ]
    },
    "Home & Kitchen": {
        "brands": ["Dyson", "Philips", "Breville", "IKEA", "KitchenAid"],
        "tags": ["appliances", "furniture", "cooking", "cleaning", "decor"],
        "items": [
            ("Coffee Maker", "Programmable drip coffee machine with 12-cup capacity and timer."),
            ("Robot Vacuum", "Smart robot vacuum cleaner with mapping technology and self-charging."),
            ("Stand Mixer", "Heavy-duty stand mixer with 5-quart stainless steel bowl and attachments."),
            ("Throw Blanket", "Soft fleece throw blanket perfect for cozy evenings on the couch."),
            ("Air Purifier", "HEPA air purifier that removes 99.97% of dust, pollen, and smoke.")
        ]
    },
    "Sports": {
        "brands": ["Wilson", "Gatorade", "Spalding", "Under Armour", "Everlast"],
        "tags": ["equipment", "fitness", "outdoor", "training", "hydration"],
        "items": [
            ("Basketball", "Official size and weight indoor/outdoor basketball with deep channels."),
            ("Yoga Mat", "Extra thick non-slip exercise mat with carrying strap."),
            ("Dumbbell Set", "Adjustable weight dumbbell set for home strength training."),
            ("Tennis Racket", "Lightweight pre-strung tennis racket for beginners to intermediate players."),
            ("Water Bottle", "Insulated stainless steel water bottle that keeps drinks cold for 24 hours.")
        ]
    }
}

def generate_products(num_products=100):
    products = []
    item_id = 1
    
    # Each loop over categories gives 20 products
    loops_needed = max(1, num_products // 20)
    
    for _ in range(loops_needed):
        for category_name, category_data in categories.items():
            for item_name, description in category_data['items']:
                brand = random.choice(category_data['brands'])
                price = round(random.uniform(10.0, 500.0), 2)
                
                num_tags = random.randint(2, 3)
                tags = random.sample(category_data['tags'], num_tags)
                
                variation_adj = random.choice(["Premium", "Essential", "Pro", "Ultra", "Classic"])
                title = f"{brand} {variation_adj} {item_name}"
                full_desc = f"{description} Featuring {tags[0]} technology. Designed by {brand}."

                product = {
                    "item_id": f"item_{item_id}",
                    "title": title,
                    "description": full_desc,
                    "category": category_name,
                    "brand": brand,
                    "price": price,
                    "metadata_tags": tags
                }
                products.append(product)
                item_id += 1
                
    return products

if __name__ == "__main__":
    os.makedirs("data", exist_ok=True)
    products = generate_products(100)
    with open("data/products.json", "w") as f:
        json.dump(products, f, indent=4)
    print(f"Generated {len(products)} synthetic products in data/products.json")
