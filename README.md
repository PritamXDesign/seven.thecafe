# SEVEN: The Cafe — Ranchi

**Brews, Bites & Good Times.** · *YUM HAIN HUM.*

Single-page website and interactive digital launch menu for **SEVEN: The Cafe**, opening soon in **Ranchi, Jharkhand**.

## Features

- **Editorial Landing Experience**: Hero section, *Why "SEVEN"* story, Ranchi Vibe highlights, and an Opening List signup (inline form + modal).
- **Complete 10-Item Digital Menu**: Driven by a single structured data source (`menu-data.js`) across six ordered categories:
  1. **Coffee** — `01. THE LAYOVER` (Classic Hot Black Coffee, ₹69), `02. THE LONG HAUL` (Classic Cold Coffee, ₹129)
  2. **Tea** — `03. THE CHAI ROUTE` (Indian Masala Tea, ₹40)
  3. **Burgers** — `04. THE PIT STOP` (Classic Veg Burger, ₹99), `05. HIGHWAY 7` (Classic Chicken Burger, ₹149)
  4. **Sandwiches** — `06. THE GREEN ROUTE` (Grilled Veg Sandwich, ₹89), `07. THE EXPLORER` (Grilled Chicken Sandwich, ₹129)
  5. **Hotdogs** — `08. THE LONG ROUTE` (Classic American Chicken Hotdog, ₹139)
  6. **Sides** — `09. THE DETOUR` (Classic French Fries, ₹79), `10. THE TRAIL MIX` (Seasoned Potato Wedges, ₹99)
- **Interactive Controls**: Sticky category navigation with scroll-spy, `All / Vegetarian / Non-vegetarian` dietary filter, and a **Recipe & Details** modal showing ingredients, preparation steps, temperature, and serving size.
- **Brand Identity**: Forest Green (`#183C32`), Charcoal (`#202321`), Warm Ivory (`#F2EFE5`), Mustard Yellow (`#FFE100`), and Muted Brass (`#B49A70`), paired with **Numans** and **Outfit** typography and dark/light transparent PNG logos.

## Project Structure

```text
seven-the-cafe/
├── index.html       # Single-page layout, hero, menu container, visit form & modals
├── styles.css       # Editorial styling, palette tokens, responsive grid & dialogs
├── menu-data.js     # Structured menu categories, products, prices & recipes
├── script.js        # Menu rendering, filters, scroll-spy & modal/form handlers
├── assets/          # Brand logos, marks & individual product photography
└── README.md
```

## Local Preview

Serve the directory with any static file server:

```sh
python3 -m http.server 8765
```

Then open [http://localhost:8765](http://localhost:8765) in your browser.
