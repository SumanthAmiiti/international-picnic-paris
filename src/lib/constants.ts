export const EVENT_CONFIG = {
  name: "International Picnic Paris",
  tagline: "Sit together. Share your food. Share your stories.",
  description:
    "A warm evening gathering beneath the Eiffel Tower where people from every corner of the world sit together, share dishes and snacks from home, and talk about their lives.",
  dateLabel: "Wednesday, 16 December 2026",
  timeLabel: "5:00 PM – 8:00 PM (Europe/Paris)",
  // December in Paris is CET (UTC+01:00)
  startIso: "2026-12-16T17:00:00+01:00",
  endIso: "2026-12-16T20:00:00+01:00",
  venueName: "Eiffel Tower, Paris",
  venueSublabel: "Champ de Mars Lawn · 7th Arrondissement, Paris",
  organizer: "Sumanth Ammiti",
  entryNote: "Free entry · Bring food or snacks from your country",
  whatsappCommunityUrl:
    "https://chat.whatsapp.com/BIvlojKNrHXKWHNVDgYEzG?s=cl&p=i&iam=2",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=Eiffel%20Tower,%20Champ%20de%20Mars,%20Paris,%20France&t=&z=15&ie=UTF8&iwloc=&output=embed",
  googleMapsDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Eiffel+Tower,+Champ+de+Mars,+Paris,+France",
} as const;

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  credit: string;
  category: string;
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: "eiffel-night-seine",
    src: "/images/gallery/eiffel-night-seine.jpg",
    alt: "Eiffel Tower illuminated in golden light at night beside the River Seine and Pont Alexandre III",
    title: "Golden Lights by the Seine",
    caption:
      "As dusk settles over Paris at 5:00 PM in December, the Eiffel Tower glows in warm gold across the river.",
    credit: "Getfunky Paris · CC BY 2.0",
    category: "Eiffel Tower at Night",
  },
  {
    id: "paris-seine-sunset",
    src: "/images/gallery/paris-seine-sunset.jpg",
    alt: "Friends from diverse backgrounds sitting together by the Seine sharing drinks and snacks",
    title: "Evening Stories by the Water",
    caption:
      "Strangers turn into friends over simple snacks, warm laughter, and unhurried Parisian evenings.",
    credit: "Jorge Royan · CC BY-SA 3.0",
    category: "Community & Stories",
  },
  {
    id: "champ-de-mars-lawn",
    src: "/images/gallery/champ-de-mars-lawn.jpg",
    alt: "People relaxing and picnicking on the green lawn of the Champ de Mars right under the Eiffel Tower",
    title: "Gathering on the Champ de Mars",
    caption:
      "Our meeting ground beneath the iron lattice—open lawns where everyone has a seat in the circle.",
    credit: "Wikimedia Commons · CC BY-SA",
    category: "Paris Picnics",
  },
  {
    id: "lebanese-sharing-table",
    src: "/images/gallery/lebanese-sharing-table.jpg",
    alt: "Assortment of traditional dishes arranged to share including hummus, stuffed grape leaves, tabbouleh, and rice",
    title: "Flavors Brought from Home",
    caption:
      "Every dish carries a memory—bring a homemade treat, street snack, pastry, or savory favorite from your country.",
    credit: "Wikimedia Commons · CC BY-SA",
    category: "Sharing Food",
  },
  {
    id: "eiffel-night-close",
    src: "/images/gallery/eiffel-night-close.jpg",
    alt: "Eiffel Tower lit up against the winter night sky with reflections shimmering on the Seine",
    title: "Winter Evening Beacon",
    caption:
      "Every hour on the hour after sundown, the tower sparkles above the picnic circle from 5 to 8 PM.",
    credit: "Wikimedia Commons · Public Domain",
    category: "Eiffel Tower at Night",
  },
  {
    id: "eiffel-promenade",
    src: "/images/gallery/eiffel-night-1.jpg",
    alt: "View of the Eiffel Tower framed by trees and Parisian avenues from Trocadero",
    title: "Open to Every Country",
    caption:
      "Whether you arrived in Paris yesterday or have lived here for years, your flag and your story belong here.",
    credit: "Mathias Reding · Unsplash",
    category: "Paris Landmarks",
  },
];

export interface ExpectCardItem {
  id: string;
  title: string;
  subtitle: string;
  frontDescription: string;
  backTitle: string;
  backDetails: string[];
  accent: "gold" | "red" | "blue" | "emerald";
  iconName: "utensils" | "globe" | "message" | "sparkles";
}

export const EXPECT_CARDS: ExpectCardItem[] = [
  {
    id: "bring-food",
    title: "Bring food",
    subtitle: "A taste of your home",
    frontDescription:
      "Bring a snack, dessert, or homemade dish from your country to pass around the blanket.",
    backTitle: "Share what you love",
    backDetails: [
      "Store-bought snacks or homemade recipes are equally welcome",
      "Label common allergens (nuts, dairy, gluten, halal/vegan)",
      "No fancy plating needed—finger foods & bite-sized treats shine",
    ],
    accent: "gold",
    iconName: "utensils",
  },
  {
    id: "meet-the-world",
    title: "Meet the world",
    subtitle: "Every passport welcome",
    frontDescription:
      "Sit next to travelers, students, expats, and locals from dozens of countries in one circle.",
    backTitle: "Paris · Open to every country",
    backDetails: [
      "Discover new cultures without leaving the Champ de Mars",
      "Icebreaker prompts help solo guests feel at home in minutes",
      "Practice French, English, Spanish, or share phrases in your tongue",
    ],
    accent: "blue",
    iconName: "globe",
  },
  {
    id: "real-conversations",
    title: "Real conversations",
    subtitle: "Beyond small talk",
    frontDescription:
      "No networking pitches, no awkward badges—just honest stories about life, home, and Paris.",
    backTitle: "Stories over status",
    backDetails: [
      "Talk about where you grew up, your favorite childhood food, or your Paris journey",
      "Seated picnic circles make it easy to join or shift conversations",
      "Leave with genuine friendships and shared WhatsApp memories",
    ],
    accent: "red",
    iconName: "message",
  },
  {
    id: "everyone-welcome",
    title: "Everyone welcome",
    subtitle: "100% free community",
    frontDescription:
      "Come solo or with friends. Zero entry fee, zero cliques—just kindness and curiosity.",
    backTitle: "Safe & inclusive space",
    backDetails: [
      "Free entry—just register so we know how many blankets to bring",
      "Non-alcoholic & alcohol-free friendly snacks always celebrated",
      "Organized with care by Sumanth Ammiti and the Paris community",
    ],
    accent: "emerald",
    iconName: "sparkles",
  },
];

export const COUNTRY_CODES = [
  { code: "+33", label: "France (+33)", flag: "🇫🇷" },
  { code: "+1", label: "USA / Canada (+1)", flag: "🇺🇸" },
  { code: "+44", label: "United Kingdom (+44)", flag: "🇬🇧" },
  { code: "+91", label: "India (+91)", flag: "🇮🇳" },
  { code: "+49", label: "Germany (+49)", flag: "🇩🇪" },
  { code: "+34", label: "Spain (+34)", flag: "🇪🇸" },
  { code: "+39", label: "Italy (+39)", flag: "🇮🇹" },
  { code: "+351", label: "Portugal (+351)", flag: "🇵🇹" },
  { code: "+31", label: "Netherlands (+31)", flag: "🇳🇱" },
  { code: "+32", label: "Belgium (+32)", flag: "🇧🇪" },
  { code: "+41", label: "Switzerland (+41)", flag: "🇨🇭" },
  { code: "+55", label: "Brazil (+55)", flag: "🇧🇷" },
  { code: "+52", label: "Mexico (+52)", flag: "🇲🇽" },
  { code: "+54", label: "Argentina (+54)", flag: "🇦🇷" },
  { code: "+57", label: "Colombia (+57)", flag: "🇨🇴" },
  { code: "+81", label: "Japan (+81)", flag: "🇯🇵" },
  { code: "+82", label: "South Korea (+82)", flag: "🇰🇷" },
  { code: "+86", label: "China (+86)", flag: "🇨🇳" },
  { code: "+61", label: "Australia (+61)", flag: "🇦🇺" },
  { code: "+65", label: "Singapore (+65)", flag: "🇸🇬" },
  { code: "+971", label: "UAE (+971)", flag: "🇦🇪" },
  { code: "+212", label: "Morocco (+212)", flag: "🇲🇦" },
  { code: "+216", label: "Tunisia (+216)", flag: "🇹🇳" },
  { code: "+213", label: "Algeria (+213)", flag: "🇩🇿" },
  { code: "+234", label: "Nigeria (+234)", flag: "🇳🇬" },
  { code: "+27", label: "South Africa (+27)", flag: "🇿🇦" },
  { code: "+90", label: "Turkey (+90)", flag: "🇹🇷" },
  { code: "+48", label: "Poland (+48)", flag: "🇵🇱" },
  { code: "+46", label: "Sweden (+46)", flag: "🇸🇪" },
  { code: "+353", label: "Ireland (+353)", flag: "🇮🇪" },
  { code: "+62", label: "Indonesia (+62)", flag: "🇮🇩" },
  { code: "+63", label: "Philippines (+63)", flag: "🇵🇭" },
  { code: "+84", label: "Vietnam (+84)", flag: "🇻🇳" },
  { code: "+66", label: "Thailand (+66)", flag: "🇹🇭" },
  { code: "+92", label: "Pakistan (+92)", flag: "🇵🇰" },
  { code: "+880", label: "Bangladesh (+880)", flag: "🇧🇩" },
  { code: "+20", label: "Egypt (+20)", flag: "🇪🇬" },
  { code: "+961", label: "Lebanon (+961)", flag: "🇱🇧" },
  { code: "+30", label: "Greece (+30)", flag: "🇬🇷" },
  { code: "+40", label: "Romania (+40)", flag: "🇷🇴" },
  { code: "+380", label: "Ukraine (+380)", flag: "🇺🇦" },
] as const;

export const SHEET_HEADERS = [
  "Timestamp",
  "Name",
  "Email",
  "WhatsApp",
  "Country",
  "Guests",
  "Food/Snack",
  "Dietary notes",
  "Email Verified",
  "WhatsApp Verified",
] as const;
