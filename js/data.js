/* =========================================================
   EcoBazar – shared demo data (products, blog, orders …)
   Edit this file to change the catalogue. Images are looked up in
   ./Images/Products/<image>  (see IMAGES.md for the full list)
========================================================= */
window.EB = window.EB || {};

/* ---------- Tags ---------- */
EB.shopTags = ['Healthy', 'Low fat', 'Vegetarian', 'Kid foods', 'Vitamins', 'Bread', 'Meat', 'Snacks', 'Tiffin', 'Launch', 'Dinner', 'Breakfast', 'Fruit'];

/* ---------- Categories ---------- */
EB.categories = [
  { key: 'Vegetable', label: 'Vegetables', icon: 'ic-broccoli' },
  { key: 'Fruit', label: 'Fresh Fruit', icon: 'bi-apple' },
  { key: 'Fish', label: 'Fish', icon: 'bi-water' },
  { key: 'Meat', label: 'Meat', icon: 'bi-egg-fried' },
  { key: 'Dairy', label: 'Dairy', icon: 'bi-cup-straw' },
  { key: 'Drinks', label: 'Drinks & Juices', icon: 'bi-cup-hot' },
  { key: 'Breakfast', label: 'Breakfast', icon: 'bi-brightness-alt-high' },
  { key: 'Other', label: 'Other', icon: 'bi-basket' }
];

/* ---------- Online product photos ----------
   Change a link here to change a photo. Remove a line to use ./Images/Products/ instead. */
EB.photos = {
  "cabbage.jpg": "https://www.themealdb.com/images/ingredients/cabbage-Medium.png",
  "lettuce.jpg": "https://www.themealdb.com/images/ingredients/lettuce-Medium.png",
  "chilli.jpg": "https://www.themealdb.com/images/ingredients/green_chilli-Medium.png",
  "corn.jpg": "https://www.themealdb.com/images/ingredients/sweetcorn-Medium.png",
  "eggplant.jpg": "https://www.themealdb.com/images/ingredients/aubergine-Medium.png",
  "capsicum.jpg": "https://www.themealdb.com/images/ingredients/red_pepper-Medium.png",
  "tomato.jpg": "https://www.themealdb.com/images/ingredients/tomatoes-Medium.png",
  "potato.jpg": "https://www.themealdb.com/images/ingredients/potatoes-Medium.png",
  "carrot.jpg": "https://www.themealdb.com/images/ingredients/carrots-Medium.png",
  "apple.jpg": "https://www.themealdb.com/images/ingredients/bramley_apples-Medium.png",
  "malta.jpg": "https://www.themealdb.com/images/ingredients/orange-Medium.png",
  "orange.jpg": "https://www.themealdb.com/images/ingredients/orange-Medium.png",
  "strawberry.jpg": "https://www.themealdb.com/images/ingredients/strawberries-Medium.png",
  "salmon.jpg": "https://www.themealdb.com/images/ingredients/salmon-Medium.png",
  "shrimp.jpg": "https://www.themealdb.com/images/ingredients/raw_king_prawns-Medium.png",
  "chicken.jpg": "https://www.themealdb.com/images/ingredients/chicken_breast-Medium.png",
  "beef.jpg": "https://www.themealdb.com/images/ingredients/beef-Medium.png",
  "mutton.jpg": "https://www.themealdb.com/images/ingredients/lamb-Medium.png",
  "milk.jpg": "https://www.themealdb.com/images/ingredients/milk-Medium.png",
  "cheese.jpg": "https://www.themealdb.com/images/ingredients/cheddar_cheese-Medium.png",
  "honey.jpg": "https://www.themealdb.com/images/ingredients/honey-Medium.png",
  "cucumber.jpg": "https://www.themealdb.com/images/ingredients/cucumber-Medium.png",
  "green-capsicum.jpg": "https://www.themealdb.com/images/ingredients/green_pepper-Medium.png",
  "red-chilli.jpg": "https://www.themealdb.com/images/ingredients/red_chilli-Medium.png",
  "oatmeal.jpg": "https://www.themealdb.com/images/ingredients/oatmeal-Medium.png",
  "bread.jpg": "https://www.themealdb.com/images/ingredients/wholegrain_bread-Medium.png",
  "eggs.jpg": "https://www.themealdb.com/images/ingredients/eggs-Medium.png",
  "cauliflower.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Chou-fleur_02.jpg?width=500",
  "mango.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Mangos_-_single_and_halved.jpg?width=500",
  "tilapia.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Oreochromis-niloticus-Nairobi.JPG?width=500",
  "okra.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Ladies%27_Finger_BNC.jpg?width=500",
  "orange-juice.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Orange_juice_1.jpg?width=500",
  "green-tea.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Tea_leaves_steeping_in_a_zhong_%C4%8Daj_05.jpg?width=500",
  "soft-drink.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Coca-Cola_Glas_mit_Eis.jpg?width=500",
  "corn-flakes.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Cornflakes_in_bowl.jpg?width=500",
  "watermelon.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Watermelon_cross_BNC.jpg?width=500"
};

/* Transparent PNG cut-outs; if one fails to load, the previous photo is used */
(function () {
  const png = { cauliflower: 'cauliflower', mango: 'mango', tilapia: 'tilapia', okra: 'okra', 'orange-juice': 'orange_juice', 'green-tea': 'green_tea', 'soft-drink': 'coca_cola', 'corn-flakes': 'corn_flakes', watermelon: 'watermelon' };
  const backup = {};
  Object.keys(png).forEach(k => {
    const url = 'https://www.themealdb.com/images/ingredients/' + png[k] + '-Medium.png';
    backup[url] = EB.photos[k + '.jpg'];
    EB.photos[k + '.jpg'] = url;
  });
  document.addEventListener('error', e => {
    const img = e.target, old = backup[img.getAttribute && img.getAttribute('src')];
    if (old) { e.stopImmediatePropagation(); img.src = old; }
  }, true);
})();

/* Extra product gallery photos */
Object.assign(EB.photos, {
  "cabbage-2.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/A_large_cabbage.jpg?width=500",
  "cabbage-3.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/Cabbages_-_garden.JPG?width=500",
  "cabbage-4.jpg": "https://commons.wikimedia.org/wiki/Special:FilePath/CabbageBG.JPG?width=500"
});

/* Blog "Our Gallery" (all 8) and Home 3 Instagram (first 6) */
EB.galleryPhotos = [
  'https://commons.wikimedia.org/wiki/Special:FilePath/Vegetable_market_in_Heraklion.jpg?width=500',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Zucchini_in_basket_2021_G1.jpg?width=500',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Peas_in_pods_2016_G1.jpg?width=500',
  'https://commons.wikimedia.org/wiki/Special:FilePath/GarlicBasket.jpg?width=500',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Fruits_veggies.png?width=500',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Watermelon_cross_BNC.jpg?width=500',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Mangos_-_single_and_halved.jpg?width=500',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Orange_juice_1.jpg?width=500'
];

/* Category pictures (transparent PNG) */
EB.categoryPhotos = {
  Vegetable: 'https://www.themealdb.com/images/ingredients/cabbage-Small.png',
  Fruit: 'https://www.themealdb.com/images/ingredients/strawberries-Small.png',
  Fish: 'https://www.themealdb.com/images/ingredients/salmon-Small.png',
  Meat: 'https://www.themealdb.com/images/ingredients/beef-Small.png',
  Dairy: 'https://www.themealdb.com/images/ingredients/cheese-Small.png',
  Drinks: 'https://www.themealdb.com/images/ingredients/orange_juice-Small.png',
  Breakfast: 'https://www.themealdb.com/images/ingredients/bread-Small.png',
  Other: 'https://www.themealdb.com/images/ingredients/honey-Small.png'
};

/* ---------- Products ----------
   [id, name, category, price, oldPrice, rating, reviews, stock, badge, image] */
EB.products = [
  [1, 'Chinese Cabbage', 'Vegetable', 14.99, 0, 4, 4, 120, 'Fresh', 'cabbage.jpg'],
  [2, 'Green Lettuce', 'Vegetable', 12.99, 0, 5, 12, 95, '', 'lettuce.jpg'],
  [3, 'Green Chilli', 'Vegetable', 8.99, 0, 4, 7, 210, '', 'chilli.jpg'],
  [4, 'Sweet Corn', 'Vegetable', 14.99, 0, 4, 9, 60, '', 'corn.jpg'],
  [5, 'Eggplant', 'Vegetable', 10.99, 0, 5, 15, 80, '', 'eggplant.jpg'],
  [6, 'Red Capsicum', 'Vegetable', 16.99, 0, 4, 6, 75, '', 'capsicum.jpg'],
  [7, 'Red Tomatoes', 'Vegetable', 9.99, 12.99, 5, 21, 150, '', 'tomato.jpg'],
  [8, 'Fresh Cauliflower', 'Vegetable', 13.99, 0, 4, 8, 64, '', 'cauliflower.jpg'],
  [9, 'Big Potatoes', 'Vegetable', 7.99, 0, 5, 30, 300, '', 'potato.jpg'],
  [10, 'Fresh Carrot', 'Vegetable', 8.99, 0, 4, 11, 180, '', 'carrot.jpg'],
  [11, 'Green Apple', 'Fruit', 14.99, 20.99, 5, 18, 90, 'Sale 50%', 'apple.jpg'],
  [12, 'Indian Malta', 'Fruit', 12.99, 0, 4, 5, 70, '', 'malta.jpg'],
  [13, 'Fresh Mango', 'Fruit', 18.99, 0, 5, 26, 55, 'Popular', 'mango.jpg'],
  [14, 'Sweet Orange', 'Fruit', 11.99, 0, 4, 13, 140, '', 'orange.jpg'],
  [15, 'Fresh Strawberry', 'Fruit', 19.99, 0, 5, 17, 40, '', 'strawberry.jpg'],
  [16, 'Fresh Salmon', 'Fish', 25.99, 0, 5, 22, 30, '', 'salmon.jpg'],
  [17, 'Fresh Tilapia', 'Fish', 16.99, 0, 4, 6, 45, '', 'tilapia.jpg'],
  [18, 'Fresh Shrimp', 'Fish', 22.99, 0, 5, 14, 35, '', 'shrimp.jpg'],
  [19, 'Chicken Breast', 'Meat', 19.99, 0, 5, 19, 50, '', 'chicken.jpg'],
  [20, 'Fresh Beef', 'Meat', 29.99, 0, 4, 10, 28, '', 'beef.jpg'],
  [21, 'Fresh Mutton', 'Meat', 32.99, 0, 5, 8, 22, '', 'mutton.jpg'],
  [22, 'Fresh Milk', 'Dairy', 5.99, 0, 5, 41, 200, '', 'milk.jpg'],
  [23, 'Cheddar Cheese', 'Dairy', 12.99, 0, 4, 12, 66, '', 'cheese.jpg'],
  [24, 'Organic Honey', 'Other', 15.99, 0, 5, 33, 85, '', 'honey.jpg'],
  [25, 'Ladies Finger', 'Vegetable', 12.99, 14.99, 4, 5, 0, '', 'okra.jpg'],
  [26, 'Green Cucumber', 'Vegetable', 14.99, 20.99, 4, 9, 110, 'Sale 50%', 'cucumber.jpg'],
  [27, 'Green Capsicum', 'Vegetable', 14.99, 0, 4, 7, 88, '', 'green-capsicum.jpg'],
  [28, 'Red Chilli', 'Vegetable', 14.99, 0, 4, 6, 99, '', 'red-chilli.jpg'],
  [29, 'Fresh Orange Juice', 'Drinks', 6.49, 0, 5, 24, 120, '', 'orange-juice.jpg'],
  [30, 'Organic Green Tea', 'Drinks', 9.99, 0, 4, 16, 140, '', 'green-tea.jpg'],
  [31, 'Sparkling Soft Drink', 'Drinks', 3.49, 4.49, 4, 11, 260, '', 'soft-drink.jpg'],
  [32, 'Corn Flakes', 'Breakfast', 7.99, 0, 4, 20, 130, '', 'corn-flakes.jpg'],
  [33, 'Oat Meal', 'Breakfast', 8.49, 0, 5, 14, 100, '', 'oatmeal.jpg'],
  [34, 'Brown Bread', 'Breakfast', 4.99, 0, 4, 9, 75, '', 'bread.jpg'],
  [35, 'Farm Fresh Eggs', 'Dairy', 6.99, 0, 5, 27, 160, '', 'eggs.jpg'],
  [36, 'Fresh Watermelon', 'Fruit', 13.49, 0, 4, 10, 48, '', 'watermelon.jpg']
].map(a => {
  const [id, name, category, price, oldPrice, rating, reviews, stock, badge, image] = a;
  const tagPool = { Vegetable: ['Vegetables', 'Healthy', 'Organic', 'Fresh'], Fruit: ['Fruit', 'Healthy', 'Vitamins', 'Fresh'], Fish: ['Seafood', 'Protein', 'Fresh'], Meat: ['Meat', 'Protein', 'Fresh'], Dairy: ['Dairy', 'Kid foods', 'Fresh'], Drinks: ['Beverages', 'Vitamins'], Breakfast: ['Breakfast', 'Bread', 'Healthy'], Other: ['Organic', 'Natural'] };
  const stem = image.replace(/\.[a-z]+$/, '');
  return {
    id, name, category, price, oldPrice, rating, reviews, stock, badge, image,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    sku: String(2000000 + id * 937).replace(/(\d)(?=(\d{2})+$)/, '$1,'),
    brand: 'Farmary',
    tags: [...new Set([...tagPool[category], name.split(' ').pop(), ...[3, 5, 7].map((m, k) => EB.shopTags[(id * m + k * 2) % EB.shopTags.length])])],
    weight: ((id * 7) % 5 + 1).toString().padStart(2, '0'),
    color: ({ Vegetable: 'Green', Fruit: 'Mixed', Fish: 'Silver', Meat: 'Red', Dairy: 'White', Drinks: 'Clear', Breakfast: 'Golden', Other: 'Golden' })[category],
    type: 'Organic',
    gallery: [image, stem + '-2.jpg', stem + '-3.jpg', stem + '-4.jpg'],
    desc: 'Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Nulla nibh diam, blandit vel consequat nec, ultrices et ipsum. Nulla varius magna a consequat pulvinar.'
  };
});


/* ---------- Blog ---------- */
EB.blog = [
  [1, 'Seven ways a seasonal fruit bowl keeps your family healthy', 'Food', 'blog-1.jpg', 'Nov 18'],
  [2, 'Why a squeeze of lemon makes every salad taste brighter', 'Cooking', 'blog-2.jpg', 'Nov 18'],
  [3, 'From farm to table: how fresh vegetables reach your door', 'Vegetables', 'blog-3.jpg', 'Nov 18'],
  [4, 'Visiting the city market: our favourite fresh produce stalls', 'Food', 'blog-4.jpg', 'Nov 18', true],
  [5, 'Colourful peppers: the easiest way to add vitamins to dinner', 'Vegetables', 'blog-5.jpg', 'Nov 18'],
  [6, 'The humble tangerine and five reasons to eat more of it', 'Fresh Fruit', 'blog-6.jpg', 'Nov 18'],
  [7, 'Juicy oranges: storing, peeling and squeezing like a pro', 'Fresh Fruit', 'blog-7.jpg', 'Nov 18'],
  [8, 'Strawberry season is here, and this is how to pick the best', 'Fresh Fruit', 'blog-8.jpg', 'Nov 18'],
  [9, 'Green limes and lemons: tart, tangy and full of vitamin C', 'Beverages', 'blog-9.jpg', 'Nov 18'],
  [10, 'Citrus slices that turn plain water into a refreshing drink', 'Beverages', 'blog-10.jpg', 'Nov 18'],
  [11, 'Weekend baking with whole grain bread and farm eggs', 'Bread & Bakery', 'blog-11.jpg', 'Nov 18'],
  [12, 'Beauty from the kitchen: foods that make your skin glow', 'Beauty & Health', 'blog-12.jpg', 'Nov 18']
].map(([id, title, cat, img, date, video], i) => ({
  id, title, cat, img, date, video: !!video,
  author: 'Admin', comments: 65 - i * 3,
  tags: ['Healthy', 'Low fat', 'Vegetarian', 'Bread', 'Vitamins'].slice(0, 2 + (i % 3)),
  excerpt: 'Curabitur porttitor orci eget neque accumsan venenatis. Nunc fermentum, justo non vulputate dapibus, risus lacus cursus nunc.'
}));
EB.blogCategories = [['Fresh Fruit', 134], ['Vegetables', 150], ['Cooking', 54], ['Snacks', 47], ['Beverages', 43], ['Beauty & Health', 38], ['Bread & Bakery', 15]];

/* ---------- Team ---------- */
EB.team = [
  ['Jenny Wilson', 'Ceo & Founder', 'team-1.jpg'],
  ['Jane Cooper', 'Worker', 'team-2.jpg'],
  ['Cody Fisher', 'Security Guard', 'team-3.jpg'],
  ['Robert Fox', 'Senior Farmer Manager', 'team-4.jpg']
];

/* ---------- Testimonials ---------- */
EB.testimonials = [
  ['Robert Fox', 'Customer', 'avatar-1.jpg', 'Pellentesque eu nibh eget mauris congue mattis mattis nec tellus. Phasellus imperdiet elit eu magna dictum, bibendum cursus velit sodales. Donec sed neque eget'],
  ['Dianne Russell', 'Customer', 'avatar-2.jpg', 'The vegetables always arrive crisp and fresh. Delivery is on time and the packaging is eco friendly. I have not bought from a supermarket since I found Ecobazar.'],
  ['Eleanor Pena', 'Customer', 'avatar-3.jpg', 'Great prices, great quality and the support team answered my question within minutes. The fruit basket I ordered for my mother was a big hit.'],
  ['Jenny Wilson', 'Customer', 'customer1.png', 'Aenean et nisl eget eros consectetur vestibulum vel id erat. Aliquam feugiat massa dui. Sed sagittis diam sit amet ante sodales semper.'],
  ['Guy Hawkins', 'Customer', 'customer2.png', 'Proin sed neque nec tellus malesuada ultrices eget a justo. Nullam a nibh faucibus, semper risus ac, ultricies est.'],
  ['Kathryn Murphy', 'Customer', 'customer3.png', 'Nam sed odio diam. Mauris sagittis sapien sed convallis cursus. Proin mattis ultrices urna ac eleifend. Cras vel nisi nec lectus.']
];

/* ---------- Reviews (product page) ---------- */
EB.reviews = [
  { name: 'Kristin Watson', rating: 5, when: '2 min ago', text: 'Duis at ullamcorper nulla, eu dictum eros.', img: 'avatar-4.jpg' },
  { name: 'Jane Cooper', rating: 4, when: '30 Apr, 2021', text: 'Keep the soil evenly moist for the healthiest growth. If the sun gets too hot, Chinese cabbage tends to "bolt" or go to seed; in long periods of heat, some kind of shade may be helpful. Watch out for snails, as they will harm the plants.', img: '' },
  { name: 'Jacob Jones', rating: 5, when: '2 min ago', text: 'Vivamus eget euismod magna. Nam sed lacinia nibh, et lacinia lacus.', img: 'avatar-5.jpg' },
  { name: 'Ralph Edwards', rating: 5, when: '2 min ago', text: '200+ Canton Pak Choi Bok Choy Chinese Cabbage Seeds Heirloom Non-GMO Productive Brassica rapa VAR. chinensis, a.k.a. Canton\'s Choice, Bok Choi, from USA', img: 'avatar-6.jpg' },
  { name: 'Wade Warren', rating: 4, when: '1 hour ago', text: 'Fresh, crunchy and well packed. Delivery arrived earlier than expected.', img: 'avatar-7.jpg' },
  { name: 'Esther Howard', rating: 5, when: 'Yesterday', text: 'Great quality for the price. Will definitely order again next week.', img: 'avatar-8.jpg' }
];

/* ---------- FAQ ---------- */
EB.faq = [
  ['In elementum est a ante sodales iaculis.', 'Morbi porttitor ligula in nunc varius sagittis. Proin dui nisi, laoreet ut tempor ac, cursus vitae eros. Cras quis ultricies elit. Proin ac lectus arcu. Maecenas aliquet vel tellus at accumsan. Donec a eros non massa vulputate ornare. Vivamus ornare commodo ante, at commodo felis congue vitae.'],
  ['Etiam lobortis massa eu nibh tempor elementum.', 'How long does delivery take? Orders placed before 2 PM are delivered the same day inside the city, and within 1–2 days everywhere else. You can follow every step from the Track Order page.'],
  ['Can I return fresh products?', 'Yes. If anything arrives damaged or not fresh, contact us within 24 hours with a photo and we will refund you or send a replacement. Our 30 day money-back guarantee covers all non-perishable items.'],
  ['Aenean quis quam nec lacus semper dignissim.', 'We accept Cash on Delivery, PayPal, Amazon Pay and all major credit and debit cards. Every online payment is encrypted and processed through a secure gateway.'],
  ['Nulla tincidunt eros id tempus accumsan.', 'Create a free account to save addresses, track orders, build a wishlist and get early access to special deals. Your information is never shared with third parties.']
];

/* ---------- Seed orders for the demo account ----------
   [id, date, status, [[productId, qty], …], payment] */
EB.seedOrders = [
  [738, '2026-12-08', 'Processing', [[6, 5], [27, 2], [28, 10]], 'Paypal'],
  [703, '2026-11-24', 'On the way', [[22, 3]], 'Cash on Delivery'],
  [130, '2026-10-22', 'Completed', [[16, 2], [19, 1], [13, 3], [1, 4]], 'Paypal'],
  [561, '2026-10-01', 'Completed', [[24, 2]], 'Cash on Delivery'],
  [536, '2026-09-21', 'Completed', [[20, 4], [21, 3], [5, 2], [8, 2], [3, 1]], 'Credit Card'],
  [492, '2026-09-12', 'Completed', [[11, 3], [12, 2], [14, 1], [15, 1]], 'Paypal'],
  [4152, '2026-08-18', 'Completed', [[7, 4], [9, 6], [10, 3]], 'Paypal'],
  [8811, '2026-08-10', 'Completed', [[2, 2], [23, 2]], 'Amazon Pay'],
  [3536, '2026-07-05', 'Completed', [[18, 2]], 'Cash on Delivery'],
  [1374, '2026-06-27', 'Completed', [[17, 2]], 'Credit Card'],
  [7791, '2026-06-25', 'Completed', [[19, 2]], 'Paypal'],
  [4846, '2026-06-24', 'Completed', [[29, 3]], 'Cash on Delivery'],
  [5948, '2026-05-20', 'Completed', [[30, 2]], 'Paypal'],
  [1577, '2026-05-12', 'Completed', [[34, 5]], 'Cash on Delivery']
];

/* ---------- Locations ---------- */
EB.countries = { 'United States': ['Alabama', 'California', 'Florida', 'Illinois', 'New Mexico', 'New York', 'Texas', 'Washington DC'], 'Canada': ['Alberta', 'British Columbia', 'Ontario', 'Quebec'], 'United Kingdom': ['England', 'Scotland', 'Wales', 'Northern Ireland'], 'Bangladesh': ['Dhaka', 'Chattogram', 'Khulna', 'Rajshahi', 'Sylhet'], 'India': ['Delhi', 'Karnataka', 'Maharashtra', 'West Bengal'] };

/* ---------- Coupons ---------- */
EB.coupons = {
  ECO10: { type: 'percent', value: 10, label: '10% off your order' },
  FRESH20: { type: 'percent', value: 20, min: 50, label: '20% off orders over $50' },
  WELCOME5: { type: 'flat', value: 5, label: '$5 off your order' }
};

/* ---------- Translations (header / footer / common UI) ---------- */
EB.i18n = {
  Bangla: {
    home: 'হোম', shop: 'শপ', pages: 'পেজ', blog: 'ব্লগ', about: 'আমাদের সম্পর্কে', contact: 'যোগাযোগ',
    search: 'খুঁজুন', searchPh: 'পণ্য খুঁজুন', cart: 'শপিং কার্ট:', signin: 'সাইন ইন / সাইন আপ',
    store: 'স্টোর লোকেশন: লিংকন-৩৪৪, ইলিনয়, শিকাগো, যুক্তরাষ্ট্র', subscribe: 'সাবস্ক্রাইব', newsletter: 'আমাদের নিউজলেটার সাবস্ক্রাইব করুন',
    newsletterSub: 'আমাদের সর্বশেষ অফার এবং তাজা পণ্য সম্পর্কে জানুন।', emailPh: 'আপনার ইমেইল ঠিকানা', myAccount: 'আমার অ্যাকাউন্ট',
    helps: 'সহায়তা', categories: 'ক্যাটাগরি', addCart: 'কার্টে যোগ করুন', checkout: 'চেকআউট', goCart: 'কার্টে যান',
    wishlist: 'উইশলিস্ট', logout: 'লগ আউট', shopNow: 'এখনই কিনুন', hello: 'হ্যালো'
  }
};
