export const SITE = {
  name: "CINEFLIX",
  tagline: "Movies & series, wherever you are.",
  description:
    "Discover films and series from around the world, and stream the titles available in your region.",
};

export const MAIN_NAV = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/series", label: "Series" },
  { href: "/trending", label: "Trending" },
  { href: "/categories", label: "Categories" },
  { href: "/pricing", label: "Plans" },
] as const;

export const ACCOUNT_NAV = [
  { href: "/account", label: "Overview" },
  { href: "/account/profile", label: "Profile" },
  { href: "/account/profiles", label: "Profiles" },
  { href: "/account/watchlist", label: "Watchlist" },
  { href: "/account/continue-watching", label: "Continue watching" },
  { href: "/account/downloads", label: "Downloads" },
  { href: "/account/history", label: "History" },
  { href: "/account/subscription", label: "Subscription" },
  { href: "/account/payments", label: "Payments" },
  { href: "/account/devices", label: "Devices" },
  { href: "/account/settings", label: "Settings" },
] as const;

export const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", group: "Overview" },
  { href: "/admin/upload", label: "Upload film", group: "Overview" },
  { href: "/admin/movies", label: "Movies", group: "Catalogue" },
  { href: "/admin/series", label: "Series", group: "Catalogue" },
  { href: "/admin/episodes", label: "Episodes", group: "Catalogue" },
  { href: "/admin/genres", label: "Genres", group: "Catalogue" },
  { href: "/admin/languages", label: "Languages", group: "Catalogue" },
  { href: "/admin/rights", label: "Rights & licences", group: "Content" },
  { href: "/admin/video-assets", label: "Video assets", group: "Content" },
  { href: "/admin/users", label: "Users", group: "People" },
  { href: "/admin/admins", label: "Admins & roles", group: "People" },
  { href: "/admin/subscriptions", label: "Subscriptions", group: "People" },
  { href: "/admin/payments", label: "Payments", group: "Revenue" },
  { href: "/admin/ads", label: "Advertising", group: "Revenue" },
  { href: "/admin/reports", label: "Reports", group: "Insights" },
  { href: "/admin/settings", label: "Settings & audit", group: "Insights" },
  { href: "/admin/guide", label: "Admin guide", group: "Help" },
] as const;

export const FOOTER_LINKS = {
  Browse: [
    { href: "/movies", label: "Movies" },
    { href: "/series", label: "Series" },
    { href: "/trending", label: "Trending" },
    { href: "/popular", label: "Popular" },
    { href: "/latest", label: "Latest" },
  ],
  Company: [
    { href: "/about", label: "About" },
    { href: "/pricing", label: "Plans" },
    { href: "/contact", label: "Contact" },
    { href: "/faq", label: "FAQ" },
    { href: "/guide", label: "User guide" },
    { href: "/install", label: "Get the app" },
  ],
  Legal: [
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
    { href: "/cookies", label: "Cookies" },
  ],
} as const;
