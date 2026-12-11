# Ember & Spice – Restaurant Website

A responsive, multi-page website for **Ember & Spice**, a (fictional) Durban curry and grill restaurant in Umhlanga. Guests can browse and filter the menu, build an order for collection or delivery, book a table from live time slots and see whether the restaurant is open right now.

| | |
|---|---|
| **Author** | Zanele Mbhele |
| **Live website** | https://zanelerester.github.io/Ember-and-Spice/ |
| **Repository** | https://github.com/zanelerester/Ember-and-Spice |
| **Built with** | HTML5, CSS3 and vanilla JavaScript (no frameworks) |

## Pages

| Page | File | What it does |
|---|---|---|
| Home | `index.html` | Animated hero with live open/closed status, chef's specials you can add to your order, story, features, reviews and call to action |
| Menu | `menu.html` | Full menu rendered from a JavaScript array, with course tabs, search, vegetarian and mild filters |
| Reservations | `reservations.html` | Table booking with date picker, generated time slots (closed days, past and fully booked slots disabled), validation and confirmation |
| Contact | `contact.html` | Address, parking and accessibility info, opening-hours table with today highlighted, directions link and a contact form |
| 404 | `404.html` | Friendly "page not found" page |

## JavaScript features

- **Order cart** – a slide-out drawer on every page. Add dishes, change quantities, choose collection or delivery, and see the subtotal, delivery fee (free over R400) and total. The cart is saved in `localStorage`, so it survives page changes and refreshes.
- **Dynamic menu** – all dishes live in the `MENU` array in `script.js`. Course tabs, live search and dietary filters update the list instantly, with a dish count. Tabs can be linked to, e.g. `menu.html#desserts`.
- **Live opening hours** – the `HOURS` array drives the "Open now / Closed · opens tomorrow at 17:00" badge and the hours table.
- **Reservation time slots** – generated from the opening hours for the chosen date; Mondays are closed, past times are blocked and some slots show as fully booked.
- **Form validation** – required fields, name pattern, email format, South African mobile numbers, guest limits and date range, with messages under each field.
- **Other** – mobile hamburger menu, toast notifications, animated cart badge, steam animation, scroll-reveal effects, with `prefers-reduced-motion` support.

## SEO, accessibility and security

- Unique titles, meta descriptions, keywords, canonical and Open Graph tags; `robots.txt` and `sitemap.xml`.
- Semantic HTML, one `<h1>` per page, skip link, ARIA labels and live regions for the cart, filters and form messages.
- Content Security Policy and referrer policy; all dynamic content is added with `textContent`; external links use `rel="noopener noreferrer"`.

## Project structure

```
├── index.html
├── menu.html
├── reservations.html
├── contact.html
├── 404.html
├── style.css
├── script.js
├── favicon.svg
├── robots.txt
├── sitemap.xml
└── README.md
```

## Running locally

Open `index.html` in a browser, or run `npx serve .` in the project folder.

## Deployment

Published with GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / root**.

## Changelog

- **11 December 2026** – First version: five pages, order cart, menu filters, reservations, live hours, SEO files and README.

## Credits

- Fonts: Playfair Display and Inter from [Google Fonts](https://fonts.google.com/).
- Visuals are built with CSS gradients and standard emoji.
- Restaurant, menu, prices and reviews are fictional and for demonstration only.
