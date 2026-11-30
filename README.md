# Food Hub

Food Hub is a simple food-ordering website made with HTML, CSS and JavaScript. Users can browse dishes, add items to a cart, apply coupons and place a demo order.

## Features

- View food items with prices, descriptions and ratings
- Search and filter dishes by category
- Show vegetarian items only
- Sort by popularity, price or rating
- Save favourite dishes
- Add items to the cart and change quantities
- Apply `WELCOME20` and `FREESHIP` coupons
- Calculate subtotal, delivery fee, GST, tip and total
- Place demo orders and view order history
- View simulated order tracking
- Switch between light and dark mode
- Save cart, favourites and orders in browser Local Storage

## Technologies

- HTML
- CSS
- JavaScript
- Browser Local Storage

## Project Files

```text
Food-Hub/
├── index.html
├── style.css
├── script.js
└── README.md
```

Keep all three website files in the same folder. The HTML file links to `style.css` and `script.js`, so use these exact filenames or update the paths in `index.html`.

## How to Run

1. Open the project folder in Visual Studio Code.
2. Open `index.html`.
3. Run it with the Live Server extension, or open the file directly in a browser.

## Coupon Codes

| Code | Offer | Minimum order |
|---|---|---:|
| `WELCOME20` | 20% off (maximum ₹100) | ₹199 |
| `FREESHIP` | Free delivery | ₹149 |

Delivery is free on orders of ₹399 or more. Otherwise, the delivery fee is ₹40 unless a valid free-delivery coupon is applied.

## Notes

- This is a front-end demo. It is not connected to a real restaurant, delivery service or payment gateway.
- Cash, UPI and Card are demo payment-on-delivery options. No payment is processed.
- Order tracking is simulated.
- Cart, favourites, theme and order history are stored in the browser's Local Storage.
- There is no backend or database.

## Team

Add your team members' names, roll numbers and actual contributions here.
