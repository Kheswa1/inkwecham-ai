export type AppPresence = "PRESENT_IN_SOURCE" | "PRESENT_AS_PROJECT" | "PRESENT_IN_PRIOR_WORK" | "UNKNOWN";
export type IntegrationState = "UNKNOWN" | "CONNECTED" | "BLOCKED";
export type HealthState = "UNKNOWN" | "ONLINE" | "OFFLINE";

export type AppRegistryEntry = {
  id: string;
  name: string;
  role: string;
  presence: AppPresence;
  integration: IntegrationState;
  health: HealthState;
  repository: string | null;
  branch: string | null;
  hosting: string | null;
  plannedCapabilities: string[];
  enabledCapabilities: string[];
  dataBoundary: string;
  lastSuccessfulCheck: null;
};

export const APP_REGISTRY_VERSION = "1.0.0";

/**
 * Inventory only. This file deliberately performs no network checks and
 * enables no remote capabilities. A presence record is not a health check.
 */
export const APP_REGISTRY: readonly AppRegistryEntry[] = [
  {
    id: "inkwenative",
    name: "INKWENATIVE",
    role: "Owner administration, app registry, approvals and operational oversight.",
    presence: "PRESENT_AS_PROJECT",
    integration: "UNKNOWN",
    health: "UNKNOWN",
    repository: null,
    branch: null,
    hosting: "Floot project exists; runtime and authenticated access not verified.",
    plannedCapabilities: ["app.registry.read", "app.status.read", "approval.status.read"],
    enabledCapabilities: [],
    dataBoundary: "Central administration metadata only; do not copy specialist business records.",
    lastSuccessfulCheck: null
  },
  {
    id: "inkwecham-commerce",
    name: "InkweCham Commerce",
    role: "Products, customers, suppliers, quotations, orders and delivery evidence.",
    presence: "PRESENT_IN_SOURCE",
    integration: "UNKNOWN",
    health: "UNKNOWN",
    repository: "Kheswa1/inkwecham-ai",
    branch: "integration/inkwecham-ai-foundation",
    hosting: null,
    plannedCapabilities: ["commerce.catalog.read", "commerce.quote.draft", "commerce.order.status.read"],
    enabledCapabilities: [],
    dataBoundary: "Commerce-owned customer and commercial records remain in the Commerce data store.",
    lastSuccessfulCheck: null
  },
  {
    id: "ic-ai-city",
    name: "IC AI CITY",
    role: "Shared digital workspace and studio experience.",
    presence: "PRESENT_IN_SOURCE",
    integration: "UNKNOWN",
    health: "UNKNOWN",
    repository: "Kheswa1/IC-AI-CITY",
    branch: "main",
    hosting: "Vercel project exists but reports live=false. Latest READY deployments are preview deployments (target=null); production availability is not verified.",
    plannedCapabilities: ["city.workspace.open", "city.orchestration.request"],
    enabledCapabilities: [],
    dataBoundary: "City identity, workspace and orchestration access must be scoped to its own tenant and services.",
    lastSuccessfulCheck: null
  },
  {
    id: "avido",
    name: "AVIDO",
    role: "Video, image and creative production workspace.",
    presence: "PRESENT_IN_SOURCE",
    integration: "BLOCKED",
    health: "OFFLINE",
    repository: "Kheswa1/inkwecham-ai",
    branch: "integration/inkwecham-ai-foundation",
    hosting: "Railway production service is OFFLINE. Latest deployment FAILED because branch main did not contain the configured /video-generator root directory. Integration branch selection is staged, not deployed. No Railway variables are configured. Provider routes now fail closed by default pending owner authentication and spend controls.",
    plannedCapabilities: ["avido.job.status.read", "avido.job.draft"],
    enabledCapabilities: [],
    dataBoundary: "Media assets, prompts, provider jobs, licensing and generation costs remain in AVIDO.",
    lastSuccessfulCheck: null
  },
  {
    id: "neuralcore",
    name: "NeuralCore",
    role: "Semantic caching, provider routing and cost governance.",
    presence: "PRESENT_IN_SOURCE",
    integration: "UNKNOWN",
    health: "UNKNOWN",
    repository: "Kheswa1/NeuralCore",
    branch: "main",
    hosting: null,
    plannedCapabilities: ["neuralcore.cache.status.read", "neuralcore.provider.status.read"],
    enabledCapabilities: [],
    dataBoundary: "Orchestration and provider telemetry remain within the NeuralCore service boundary.",
    lastSuccessfulCheck: null
  },
  {
    id: "bala",
    name: "BALA",
    role: "Municipal land-access and field reporting application.",
    presence: "PRESENT_AS_PROJECT",
    integration: "BLOCKED",
    health: "UNKNOWN",
    repository: null,
    branch: null,
    hosting: "Separate Floot project exists; API and access boundary not verified.",
    plannedCapabilities: ["bala.status.read"],
    enabledCapabilities: [],
    dataBoundary: "STRICTLY ISOLATED municipal land, lease, tenant and field records. No Commerce data access.",
    lastSuccessfulCheck: null
  },
  {
    id: "toolbox",
    name: "KHESH Toolbox",
    role: "Existing utility tools coordinated through KHESH.",
    presence: "PRESENT_IN_PRIOR_WORK",
    integration: "UNKNOWN",
    health: "UNKNOWN",
    repository: null,
    branch: null,
    hosting: null,
    plannedCapabilities: [],
    enabledCapabilities: [],
    dataBoundary: "Each tool retains its existing data and permission boundary until inspected.",
    lastSuccessfulCheck: null
  }
] as const;
