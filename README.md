# EcoBazar – full project (28 pages)

Open `index.html` (or run Live Server). Everything works offline with localStorage – no backend needed.

## Pages
Home 1–5 · Shop (sidebar) · Shop (top filters) · Product details (3 tabs) · Wishlist · Cart · Checkout ·
Order complete · Blog · Single blog · About · Contact · FAQ · Sign in · Create account · Forgot password ·
Dashboard · Order history · Order details · Settings · Track order · Terms · Privacy · 404
(+ quick-view popup, cart drawer, wishlist drawer, newsletter popup)

## Demo data
* Demo login: **dianne.russell@gmail.com / password123** (has 14 past orders). Or create your own account.
* Coupons: `ECO10` (10%), `FRESH20` (20% over $50), `WELCOME5` ($5 off)
* Test card: `4242 4242 4242 4242`, any future expiry, any CVC. PayPal / Amazon Pay show a simulated redirect.
* New orders move Processing → On the way → Completed by themselves (1 min / 3 min) so the tracker can be demoed.

## Structure
* `js/data.js` – products, blog, FAQ, orders… (edit here to change the catalogue)
* `js/app.js` – cart, wishlist, login, orders, header/footer/drawers (shared by every page)
* `js/home.js` – home sections · `js/pages.js` – code for each page
* `CSS/style.css` – your original styles · `CSS/pages.css` – everything new + responsive rules
* `IMAGES.md` – list of every image file the site looks for


## Note
Frontend-only project: login, orders and payment are simulated in the browser.
