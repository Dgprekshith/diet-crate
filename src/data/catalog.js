/* All site content as data. Edit prices, copy and menus here. */

const env = import.meta.env;

export const siteConfig = {
  /* WhatsApp business number: digits only, with country code. */
  whatsapp: String(env.VITE_WHATSAPP || "917624807049").replace(/\D/g, ""),
  /* Shown in the footer. Leave empty to keep the placeholder text. */
  phoneDisplay: env.VITE_PHONE_DISPLAY ?? "+91 76248 07049",
  email: env.VITE_EMAIL || "",
  gaId: env.VITE_GA_ID || "",
  /* Empty = dummy (test) checkout. Set a real key (rzp_test_... / rzp_live_...) to use Razorpay. */
  razorpayKey: env.VITE_RAZORPAY_KEY || "",
  /* Placeholders shown when phoneDisplay / email are empty. */
  phonePlaceholder: "+91 99999 99999",
  emailPlaceholder: "hello@dietcrate.in",
};

export const crates = [
  {
    id: "slim",
    name: "SlimCrate",
    price: 249,
    color: "#3a9b5c",
    icon: "leaf",
    tag: "Slim & Light",
    tagline: "Clean energy. Light appetite.",
    description: "Calorie-controlled meals for weight management and clean energy. Lean proteins, fibre-rich vegetables and smart portions.",
    image: { src: "/img/slim.jpg", width: 354, height: 170, alt: "Salad bowl with tofu, corn and fresh greens" },
    stats: [
      { label: "Calories", value: "400–500 kcal" },
      { label: "Protein", value: "High" },
      { label: "Carbs", value: "Low" },
    ],
  },
  {
    id: "power",
    name: "PowerCrate",
    price: 289,
    color: "#2f7fd6",
    icon: "flame",
    tag: "Fit & Energized",
    tagline: "Fuel the workday.",
    description: "Balanced, protein-packed meals to fuel your workday and workouts. Complete nutrition, steady energy, no crashes.",
    image: { src: "/img/power.jpg", width: 440, height: 220, alt: "Close-up of cherry tomatoes, lettuce and chickpeas" },
    stats: [
      { label: "Calories", value: "550–650 kcal" },
      { label: "Protein", value: "High" },
      { label: "Carbs", value: "Balanced" },
    ],
  },
  {
    id: "bulk",
    name: "BulkCrate",
    price: 329,
    color: "#ef7a2a",
    icon: "dumbbell",
    tag: "Muscle & Strength",
    tagline: "Build & recover.",
    description: "Higher protein and calorie meals for muscle gain and active lifestyles. Perfect for serious training days.",
    image: { src: "/img/bulk.jpg", width: 352, height: 169, alt: "Salad bowl with grilled meat and fresh herbs" },
    stats: [
      { label: "Calories", value: "700–800 kcal" },
      { label: "Protein", value: "High" },
      { label: "Carbs", value: "Complex" },
    ],
  },
  {
    id: "balance",
    name: "BalanceCrate",
    price: 269,
    color: "#9b45c9",
    icon: "bowl",
    tag: "Wellness & Balance",
    tagline: "Steady wellness.",
    description: "Wholesome, balanced meals for overall wellness and steady nutrition. Plant-forward and fibre-rich.",
    image: { src: "/img/balance.jpg", width: 428, height: 214, alt: "Chickpeas, sweet potato cubes and red cabbage" },
    stats: [
      { label: "Calories", value: "450–550 kcal" },
      { label: "Protein", value: "Plant Forward" },
      { label: "Fibre", value: "High" },
    ],
  },
];

export const crateById = Object.fromEntries(crates.map((c) => [c.id, c]));

export const plans = [
  {
    id: "weekly",
    name: "Weekly",
    price: 1199,
    priceLabel: "₹1,199",
    sub: "5 meals · Mon–Fri · ₹239 / meal",
    features: ["Free delivery to IT parks", "Flex swap any day", "Skip any day"],
    cta: { label: "Choose this plan", wa: "Hi Diet Crate, I would like to choose the Weekly plan (5 meals, Mon-Fri, Rs 1,199).", style: "btn-solid" },
  },
  {
    id: "monthly",
    name: "Monthly",
    price: 4799,
    priceLabel: "₹4,799",
    sub: "22 meals · Mon–Fri · ₹218 / meal",
    features: ["Save ₹400 / month", "Priority support", "Bonus dessert on Fridays"],
    featured: true,
    cta: { label: "Choose this plan", wa: "Hi Diet Crate, I would like to choose the Monthly plan (22 meals, Mon-Fri, Rs 4,799).", style: "btn-white" },
  },
  {
    id: "corporate",
    name: "Corporate",
    price: null,
    priceLabel: "Custom",
    sub: "Bulk plans for IT parks · Talk to us",
    features: ["Dedicated delivery slot", "Invoiced billing", "Dietician consult"],
    cta: { label: "Talk to us", prefill: "IT Park pilot", style: "btn-solid" },
  },
];

export const steps = [
  { icon: "phone", title: "1. Pick your crate", text: "Choose from SlimCrate, PowerCrate, BulkCrate or BalanceCrate." },
  { icon: "utensils", title: "2. Customize menu", text: "Tell us your preferences — we match meals to your goals." },
  { icon: "truck", title: "3. Fresh delivery", text: "Hot & fresh, delivered to your desk across Bangalore IT parks." },
  { icon: "check", title: "4. Eat. Repeat.", text: "Skip, swap or pause any day — no commitments." },
];

export const sampleMenu = [
  { day: "Mon", slim: "Grilled chicken, quinoa, broccoli", power: "Paneer rice bowl, salad", bulk: "Chicken biryani, raita", balance: "Dal, brown rice, sabzi" },
  { day: "Tue", slim: "Zucchini noodles, prawns", power: "Egg bhurji wrap, veggies", bulk: "Lamb pulao, curd", balance: "Rajma, roti, salad" },
  { day: "Wed", slim: "Tofu stir fry, greens", power: "Chicken khichdi", bulk: "Paneer tikka rice, dal", balance: "Veg thali, millet roti" },
  { day: "Thu", slim: "Grilled fish, salad", power: "Rajma rice, raita", bulk: "Keema pav, chana", balance: "Palak paneer, brown rice" },
  { day: "Fri", slim: "Chicken salad bowl", power: "Veg biryani, raita", bulk: "Chicken pulao, dal", balance: "Chole, jeera rice" },
];

export const serviceArea = "Yeswanthpur, Bangalore";

export const itParks = ["Brigade Deccan Heights", "Brigade Twin Towers", "DNR Altitude", "Sattva"];

export const enquiryTypes = ["Placing an order", "Free tasting", "IT Park pilot", "Something else"];

export const aboutValues = [
  "Fresh cooked every morning",
  "Zero preservatives",
  "Dietician-approved recipes",
  "Jain meals available",
  "Delivered to your desk",
  "No long-term commitment",
];

/* Brand story shown in the floating About us panel. */
export const brand = {
  name: "Diet Crate",
  tagline: "Healthy food. Real people. Real care.",
  story: [
    "Diet Crate started as a small neighbourhood kitchen in Yeswanthpur serving home-style meals. When regulars from nearby tech parks kept asking for lighter, healthier lunches they could eat at their desks, we started packing nutrition-matched meals for them.",
    "Those first lunch boxes became Diet Crate. Today our chefs work with a dietician to plan every weekly menu, balancing protein, carbs and fibre for each of our four crates.",
    "Everything is cooked fresh each morning with seasonal produce and zero preservatives, then delivered hot to your desk by lunch.",
  ],
  stats: [
    { value: "4", label: "Signature crates" },
    { value: "0", label: "Preservatives" },
    { value: "Daily", label: "Fresh cooked" },
  ],
};
