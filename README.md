# SEVEN: The Cafe — Ranchi

**Brews, Bites & Good Times.**

Single-page website and interactive digital menu for **SEVEN: The Cafe**, open daily (`2:00 PM – 10:00 PM`) in **Ranchi, Jharkhand**.

## Features

- **Fixed Full-Site Backdrop & Frosted Surfaces**: Full-viewport fixed café photography (`assets/hero-cafe.jpg`) with translucent sections and frosted-glass cards across desktop and mobile.
- **Editorial Sections**:
  - **Hero**: Centered brand logo, daily hours (`2 PM – 10 PM`), quick stats, and **Reserve a Table** modal trigger.
  - **Why "SEVEN" (`#philosophy`)**: Custom `7` vector mark and core kitchen promises (*Fresh to Order*, *Separate Veg & Non-Veg Prep*, *2 PM – 10 PM Daily*).
  - **Complete 14-Item Digital Menu (`#menu`)**: Grouped into **Beverages (5)**, **Food (7)**, and **Sides (2)** from `menu-data.js`:
    1. **Coffee (3)** — `BLACK COFFEE`, `COLD COFFEE`, `MILK COFFEE`
    2. **Tea (2)** — `MILK TEA`, `BLACK TEA`
    3. **Burgers (3)** — `CLASSIC VEG BURGER`, `CLASSIC CHICKEN BURGER`, `CLUB CHICKEN BURGER`
    4. **Sandwiches (3)** — `CLASSIC VEG SANDWICH`, `CLASSIC CHICKEN SANDWICH`, `CLUB CHICKEN SANDWICH`
    5. **Hotdogs (1)** — `CLASSIC CHICKEN HOTDOG`
    6. **Sides (2)** — `CLASSIC FRENCH FRIES`, `POTATO WEDGES`
  - **Interactive Menu Controls**: Sticky menu heading + filter bar (fades out smoothly at Meals), `All / Beverages / Food / Sides` tabs, 3-dot dietary filter (White = All, Green = Vegetarian, Red = Non-vegetarian), local-storage `Save` / `Saved` filter, and a **Recipe & Details** modal.
  - **Meals (`#cat-meals`)**: Customizable **Veg Meal** and **Non-Veg Meal** builders (*Three Picks. One Meal. 7% Less.*) with live triptych photography previews.
  - **The Ranchi Vibe (`#space`)**: Dark forest-green interactive infographic with a 20-second circular clock-ring auto-advance timer across three daily slots (`Focus & First Pour`, `Chai & Golden Hour`, `Late Bites & Hangout`), Focus/Buzz meters, and key facts strip.
  - **Visit & Reservations (`#visit`)**: Ranchi hours (`2:00 PM – 10:00 PM`), contact (`hello@seventhecafe.in` · [@seventhecafe.in](https://www.instagram.com/seventhecafe.in/)), and **Reserve Your Spot** form.
- **Local SEO**: Ranchi-focused metadata, Open Graph/Twitter tags, and `CafeOrCoffeeShop` Schema.org JSON-LD.
- **Brand Identity**: Forest Green (`#183C32` / `#122E26`), Warm Ivory (`#F2EFE5`), Mustard Yellow (`#FFE100`), and Muted Brass (`#B49A70`), paired with **Numans** and **Outfit** typography.

## Project Structure

```text
seven-the-cafe/
├── index.html       # Single-page layout, SEO/JSON-LD, menu container, visit form & modals
├── styles.css       # Brand tokens, fixed backdrop, frosted glass, responsive grid & animations
├── menu-data.js     # Structured 14-item menu categories, recipes & meal options
├── script.js        # Menu rendering, filters, sticky fade, 20s vibe clock, modals & forms
├── assets/          # Brand logos, marks & 45-degree matched product photography
└── README.md
```

## Local Preview

Serve the directory with any static file server:

```sh
python3 -m http.server 8765
```

Then open [http://localhost:8765](http://localhost:8765) in your browser.
