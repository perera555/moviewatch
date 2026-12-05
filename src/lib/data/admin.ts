/**
 * Sample admin data (fictional) shown until PostgreSQL + Prisma are connected.
 * Each list maps to a table in prisma/schema.prisma.
 */

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  plan: "Free" | "Standard" | "Premium";
  status: "Active" | "Suspended" | "Pending";
  country: string;
  joined: string;
  lastActive: string;
  profiles: number;
  devices: number;
  watchHours: number;
}

const FIRST = ["Nimal", "Ayesha", "Kavin", "Priya", "Tharindu", "Meena", "Rahul", "Sara", "Dilshan", "Fathima", "Arjun", "Emily", "Chamari", "Vikram", "Nethmi", "Omar", "Lakshmi", "James", "Sanduni", "Ravi", "Hiruni", "Kumar", "Anjali", "Daniel"];
const LAST = ["Perera", "Silva", "Kumar", "Fernando", "Rajan", "Sharma", "Jayasinghe", "Khan", "Dias", "Nair", "Wickramasinghe", "Brown"];
const COUNTRIES = ["LK", "LK", "LK", "IN", "IN", "GB", "AU", "CA", "US", "AE"];
const PLANS: AdminUser["plan"][] = ["Free", "Free", "Standard", "Premium", "Standard", "Free"];
const STATUSES: AdminUser["status"][] = ["Active", "Active", "Active", "Active", "Pending", "Suspended"];

export const adminUsers: AdminUser[] = Array.from({ length: 48 }, (_, i) => {
  const first = FIRST[i % FIRST.length];
  const last = LAST[(i * 7) % LAST.length];
  const month = ((i * 5) % 12) + 1;
  return {
    id: `u-${(1001 + i).toString()}`,
    name: `${first} ${last}`,
    email: `${first}.${last}${i}`.toLowerCase() + "@example.com",
    plan: PLANS[i % PLANS.length],
    status: STATUSES[(i * 3) % STATUSES.length],
    country: COUNTRIES[(i * 3) % COUNTRIES.length],
    joined: `2026-${month.toString().padStart(2, "0")}-${((i * 3) % 27 + 1).toString().padStart(2, "0")}`,
    lastActive: `${(i * 7) % 23 + 1}h ago`,
    profiles: (i % 4) + 1,
    devices: (i % 3) + 1,
    watchHours: (i * 37) % 210,
  };
});

export interface AdminPayment {
  id: string;
  user: string;
  plan: string;
  amount: string;
  method: "Card" | "Bank transfer";
  reference: string;
  status: "Paid" | "Pending verification" | "Refunded" | "Failed";
  date: string;
}

export const adminPayments: AdminPayment[] = adminUsers
  .filter((u) => u.plan !== "Free")
  .map((u, i) => ({
    id: `pay-${5000 + i}`,
    user: u.name,
    plan: u.plan,
    amount: u.plan === "Premium" ? "LKR 1,990" : "LKR 990",
    method: i % 3 === 0 ? "Bank transfer" : "Card",
    reference: i % 3 === 0 ? `CFX-${(482913 + i * 7919).toString(36).toUpperCase().slice(0, 6)}` : `ch_${(9128 + i * 31).toString(16)}`,
    status: i % 3 === 0 && i % 2 === 0 ? "Pending verification" : i === 7 ? "Refunded" : i === 11 ? "Failed" : "Paid",
    date: u.joined,
  }));

export const adminStats = {
  users: 12480,
  activeSubscriptions: 3215,
  monthlyRevenue: "LKR 4.1M",
  hoursWatched: 88340,
  weeklyViews: [420, 510, 480, 620, 700, 860, 940],
  weeklyRevenue: [310, 330, 360, 350, 410, 450, 470],
};

export const adminAds = [
  { name: "Tea Country Tourism — Spring", placement: "Pre-roll (free tier)", impressions: 182300, ctr: "1.9%", status: "Running" },
  { name: "Mobile Data Bundle", placement: "Home banner", impressions: 94200, ctr: "0.8%", status: "Running" },
  { name: "Festival Sale", placement: "Mid-roll", impressions: 0, ctr: "—", status: "Scheduled" },
];

export const adminAudit = [
  { who: "Super Admin", what: "Updated licence window", target: "The Last Monsoon", when: "2h ago" },
  { who: "Content Manager", what: "Published title", target: "Campus Cricket", when: "5h ago" },
  { who: "Finance Manager", what: "Verified bank transfer", target: "pay-5003", when: "1d ago" },
  { who: "Support", what: "Reset password email", target: "u-1012", when: "2d ago" },
];
