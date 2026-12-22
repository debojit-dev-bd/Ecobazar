# EcoBazar — Complete Image Upload Guide

## Online product images (no HTML editing)

All online product image links are managed in **`js/data.js`**, inside `EB.photos`. The website now reads this mapping for product cards, search results, cart/wishlist views, and the main product image. Product gallery thumbnails also use this mapping when a matching filename is present.

Example:

```js
EB.photos = {
  "cabbage.jpg": "https://example.com/cabbage-photo.jpg",
  "lettuce.jpg": "https://example.com/lettuce-photo.jpg"
};
```

To replace a product photo, keep the product's existing image filename as the key (for example `cabbage.jpg`) and replace only the URL. The URL must be a direct, publicly accessible image URL (usually ending in `.jpg`, `.jpeg`, `.png`, `.webp`, or a direct image response). A normal webpage URL will not work as an image.

If a filename is not present in `EB.photos`, the site uses the local image at `Images/Products/<filename>`. If an online gallery URL fails, its thumbnail falls back to the matching local file.

For extra product gallery photos, add entries using the generated gallery filenames, such as `cabbage-2.jpg`, `cabbage-3.jpg`, and `cabbage-4.jpg`, then use those URLs in `EB.photos` too.


You can replace the website pictures without editing HTML, CSS or JavaScript by saving each image with the exact filename below in the correct folder. Keep the spelling, hyphens and file extension exactly the same.

## 1. Main image folder: `Images/`

| Save this exact filename | Used for |
|---|---|
| `hero1.png`, `hero2.png`, `hero3.png` | Home page slider |
| `milk-banner.png` | Home 3 milk advertisement |
| `drink-banner.png` | Home 3 drinks advertisement |
| `breakfast-banner.png` | Home 3 breakfast advertisement |
| `stopwatch1.png` | Home 3 special-deal left image |
| `stopwatch2.png` | Home 3 special-deal right image |
| `video-thumbnail.jpg` | Video preview image on Home 2 and Home 3 |
| `farm-video.mp4` | Video played on Home 2 and Home 3 |
| `about-1.jpg` | About page left image and Home 4 About teaser |
| `about-farmer.jpg` | About page green farmer section |
| `delivery-boy.png` | About page delivery section |
| `banner-bg.jpg` | Breadcrumb/banner background |
| `shop-banner.jpg` | Shop page banner |
| `discount-banner.jpg` | Shop discount banner |
| `newsletter-popup.jpg` | Newsletter popup |
| `404.png` | 404 illustration |
| `user-avatar.jpg` | Default account avatar |
| `blog-promo.jpg` | Promo image inside a single blog article |
| `promo-1.jpg` | Home 2: Best Deals / Sale of the Month card |
| `promo-2.jpg` | Home 2: Low-Fat Meat card |
| `promo-3.jpg` | Home 2: Summer Sale / Fresh Fruit card |
| `ad-fruit.jpg` | Home 4: Summer Sale / 75% OFF banner |
| `ad-sale.jpg` | Home 4: Best Deal / Deal of the Month banner |
| `customer1.png`, `customer2.png`, `customer3.png` | Additional testimonial avatars |
| `instagram1.png` … `instagram8.png` | Footer Instagram gallery |

## 2. Home 2 image locations

Save the three promotional backgrounds directly inside `Images/`:

- `Images/promo-1.jpg` — Best Deals / Sale of the Month
- `Images/promo-2.jpg` — Low-Fat Meat
- `Images/promo-3.jpg` — Summer Sale / Fresh Fruit                                    

The team section uses `Images/team/team-1.jpg` through `team-4.jpg`. The testimonial portraits use the customer folder listed below. The footer is automatically inserted into the `#siteFooter` area; it is not meant to be typed manually into the HTML.

## 3. Home 3 image locations

- Latest News thumbnails: `Images/blog/blog-1.jpg` through `blog-12.jpg`
- Instagram strip: `Images/instagram1.png` through `instagram8.png`
- Video preview: `Images/video-thumbnail.jpg`
- Video file: `Images/farm-video.mp4`
- Special deal images: `Images/stopwatch1.png` and `Images/stopwatch2.png`
- Advertisement images: `Images/milk-banner.png`, `drink-banner.png`, `breakfast-banner.png`

If a News card shows a leaf/blank placeholder, check that the matching `Images/blog/blog-N.jpg` file exists and that its name is spelled exactly.

## 4. Home 4 image locations

- Summer Sale / 75% OFF: `Images/ad-fruit.jpg`
- Best Deal / Deal of the Month: `Images/ad-sale.jpg`
- Best Deals card: `Images/promo-1.jpg`
- Low-Fat Meat card: `Images/promo-2.jpg`
- Summer Sale / Fresh Fruit card: `Images/promo-3.jpg`
- Customer testimonial portraits: `Images/customers/avatar-1.jpg` through `avatar-8.jpg`
- Latest News thumbnails: `Images/blog/blog-1.jpg` through `blog-12.jpg`

## 5. About page images

The first image beside “100% Trusted Organic Food Store” is already connected in `about.html` as `Images/about-1.jpg`.

The “We Delivered, You Enjoy Your Order” image is `Images/delivery-boy.png`.

The team portraits are loaded from the data list, not directly from the HTML:
- `Images/team/team-1.jpg`
- `Images/team/team-2.jpg`
- `Images/team/team-3.jpg`
- `Images/team/team-4.jpg`

Client testimonial portraits are:
- `Images/customers/avatar-1.jpg` … `avatar-8.jpg`

## 6. Blog and single-blog images

Blog cards are controlled by `EB.blog` in `js/data.js`. Their image filenames are already set to `blog-1.jpg` through `blog-12.jpg`.

Put those files in `Images/blog/`.

The single-blog main image and its two in-article images are automatically selected from the same blog image collection. The sidebar gallery uses:
- `Images/blog/gallery-1.jpg` … `gallery-8.jpg`

The author portrait is `Images/team/team-1.jpg`.

## 7. Product image thumbnails and product video

### Product photos
Put product photos in `Images/Products/` and use the product's existing filename, for example:
- `Images/Products/cabbage.jpg`
- `Images/Products/apple.jpg`
- `Images/Products/chicken.jpg`

Optional extra gallery photos use the same product name with a number:
- `cabbage-2.jpg`
- `cabbage-3.jpg`
- `cabbage-4.jpg`

The same pattern works for any product, such as `apple-2.jpg`. The product page automatically displays the available gallery images.

### Product video
The two product-page video panels currently do not have a product-specific video source wired to them. The existing Home video uses `Images/farm-video.mp4` and `Images/video-thumbnail.jpg`. For a product video, use a video file in MP4 format. The current project needs a small code connection to make a product-specific video play; simply adding a file will not make those two product video buttons work yet.

## 8. Folder map

```text
ecobazar/
└── Images/
    ├── Products/
    ├── blog/
    │   ├── blog-1.jpg ... blog-12.jpg
    │   └── gallery-1.jpg ... gallery-8.jpg
    ├── team/
    │   ├── team-1.jpg ... team-4.jpg
    ├── customers/
    │   └── avatar-1.jpg ... avatar-8.jpg
    ├── promo-1.jpg
    ├── promo-2.jpg
    ├── promo-3.jpg
    ├── ad-fruit.jpg
    ├── ad-sale.jpg
    ├── video-thumbnail.jpg
    └── farm-video.mp4
```

## Image tips
- Use JPG/JPEG for photographs and PNG for transparent product cut-outs/logos.
- Use landscape images for banners and cards; use square or portrait images for people.
- Do not rename an image after uploading unless you also update the mapping.
- Keep all image files inside the project folder so relative paths continue to work.
