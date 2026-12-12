export type PlanId = "free" | "pro" | "agency";

export interface PlanSpec {
  id: PlanId;
  name: string;
  priceInrMonthly: number;
  priceUsdMonthly: number;
  maxActiveRequests: number;
  maxStorageBytes: number;
  aiPrecheckEnabled: boolean;
  whatsappAutomationEnabled: boolean;
  features: string[];
}

export const PLANS: Record<PlanId, PlanSpec> = {
  free: {
    id: "free",
    name: "Starter",
    priceInrMonthly: 0,
    priceUsdMonthly: 0,
    maxActiveRequests: 3,
    maxStorageBytes: 500 * 1024 * 1024, // 500 MB
    aiPrecheckEnabled: false,
    whatsappAutomationEnabled: false,
    features: [
      "Up to 3 active client requests",
      "500 MB private R2 storage",
      "Email notifications & 1-click WhatsApp link",
      "Basic audit trail",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceInrMonthly: 999,
    priceUsdMonthly: 19,
    maxActiveRequests: 30,
    maxStorageBytes: 15 * 1024 * 1024 * 1024, // 15 GB
    aiPrecheckEnabled: true,
    whatsappAutomationEnabled: false,
    features: [
      "Up to 30 active client requests",
      "15 GB private R2 storage",
      "Gemini AI document pre-check",
      "Automated email reminders + 1-click ZIP export",
    ],
  },
  agency: {
    id: "agency",
    name: "Agency",
    priceInrMonthly: 2499,
    priceUsdMonthly: 49,
    maxActiveRequests: 250,
    maxStorageBytes: 100 * 1024 * 1024 * 1024, // 100 GB
    aiPrecheckEnabled: true,
    whatsappAutomationEnabled: true,
    features: [
      "Up to 250 active client requests",
      "100 GB private R2 storage",
      "AI pre-check + auto file renaming",
      "WhatsApp Business API automation & custom branding",
    ],
  },
};

export function getPlanSpec(plan: string | null | undefined): PlanSpec {
  if (plan === "pro" || plan === "agency") return PLANS[plan];
  return PLANS.free;
}