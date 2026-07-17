import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const WIDGET_URI = "ui://architecture-project-swarm/cockpit-v1.html";
const WIDGET_HTML = readFileSync(path.join(ROOT_DIR, "public", "widget.html"), "utf8");
const phases = ["Brief", "Research", "Programming", "Concept", "Schematic design", "Technical review", "Report", "Boards and jury"];

const specialists = {
  research: { name: "Research and precedent", output: "Source table, case-study matrix, site/climate findings, and verified-code checklist.", guidance: "Use web search for current, citable sources." },
  programming: { name: "Architectural programming", output: "User matrix, area schedule, adjacency matrix, zoning, and circulation brief.", guidance: "Use verified standards and state all area assumptions." },
  visualization: { name: "Concept and visualization", output: "Concept alternatives, diagram specifications, plan-sketch brief, and image prompts.", guidance: "Use image generation only for conceptual visuals, never certified drawings." },
  technical: { name: "Technical review", output: "Priority-ranked coordination, accessibility, environmental, and buildability review.", guidance: "Flag professional verification for code, structural, MEP, and permitting work." },
  documents: { name: "Report and jury production", output: "Chapter outline, source-aware draft, board copy, captions, and jury Q-and-A.", guidance: "Use documents for chapters and Canva only after user approval of design changes." },
} as const;

const blueprintOutputSchema = {
  projectTitle: z.string(),
  projectType: z.string(),
  location: z.string(),
  currentStage: z.enum(["idea", "research", "design", "documentation", "jury"]),
  targetDate: z.string(),
  language: z.enum(["English", "Arabic", "Bilingual"]),
  priorities: z.array(z.string()),
  nextPhase: z.string(),
  phases: z.array(z.string()),
  specialists: z.array(z.object({
    id: z.string(),
    name: z.string(),
    output: z.string(),
    guidance: z.string(),
  })),
};

const specialistWorkOutputSchema = {
  projectTitle: z.string(),
  phase: z.string(),
  role: z.string(),
  task: z.string(),
  expectedOutput: z.string(),
  toolGuidance: z.string(),
  inputsAvailable: z.array(z.string()),
  missingInputs: z.array(z.string()),
  qualityGate: z.string(),
};

const readinessOutputSchema = {
  reviewStage: z.enum(["concept", "schematic", "report", "boards", "jury"]),
  required: z.array(z.string()),
  completedDeliverables: z.array(z.string()),
  missing: z.array(z.string()),
  professionalChecks: z.array(z.string()),
};

function appDomain() {
  const value = process.env.APP_PUBLIC_URL?.trim();
  if (!value) return undefined;
  try { return new URL(value).origin; } catch { return undefined; }
}

function createAppServer(): McpServer {
  const server = new McpServer({ name: "architecture-project-swarm", version: "1.0.0" });

  registerAppResource(server, "project-cockpit", WIDGET_URI, {}, async () => ({
    contents: [{
      uri: WIDGET_URI,
      mimeType: RESOURCE_MIME_TYPE,
      text: WIDGET_HTML,
      _meta: {
        ui: { prefersBorder: true, domain: appDomain(), csp: { connectDomains: [], resourceDomains: [] } },
        "openai/widgetDescription": "Architecture Project Swarm cockpit for phased graduation-project delivery.",
      },
    }],
  }));

  registerAppTool(server, "create_project_blueprint", {
    title: "Create architecture project blueprint",
    description: "Use this when a user wants to start or organize an architecture graduation project from a brief. Returns a phased workflow and specialist work packets.",
    inputSchema: {
      projectTitle: z.string().min(3).describe("Working project title."),
      projectType: z.string().min(2).describe("Building or development type."),
      location: z.string().min(2).refine((value) => !/undecided|unknown|tbd|placeholder/i.test(value), "A confirmed project city or site is required.").describe("Confirmed project city and country."),
      currentStage: z.enum(["idea", "research", "design", "documentation", "jury"]).default("idea"),
      targetDate: z.string().min(4).describe("Confirmed final-jury or submission date."),
      language: z.enum(["English", "Arabic", "Bilingual"]).describe("Confirmed primary project language."),
      priorities: z.array(z.string().min(2)).max(6).default([]),
    },
    outputSchema: blueprintOutputSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
    _meta: {
      ui: { resourceUri: WIDGET_URI },
      "openai/toolInvocation/invoking": "Creating architecture project blueprint",
      "openai/toolInvocation/invoked": "Architecture project blueprint ready",
    },
  }, async ({ projectTitle, projectType, location, currentStage, targetDate, language, priorities }) => {
    const nextPhase = currentStage === "idea" ? "Brief" : currentStage === "research" ? "Programming" : currentStage === "design" ? "Technical review" : currentStage === "documentation" ? "Boards and jury" : "Jury rehearsal";
    return {
      content: [{ type: "text" as const, text: `Created the ${projectTitle} project blueprint. Next focus: ${nextPhase}.` }],
      structuredContent: { projectTitle, projectType, location, currentStage, targetDate, language, priorities, nextPhase, phases, specialists: Object.entries(specialists).map(([id, specialist]) => ({ id, ...specialist })) },
      _meta: { "openai/outputTemplate": WIDGET_URI },
    };
  });

  registerAppTool(server, "delegate_specialist_work", {
    title: "Create specialist work packet",
    description: "Use this when the user asks an architecture specialist to complete one bounded project task. Creates a task packet for the selected specialist.",
    inputSchema: {
      specialist: z.enum(["research", "programming", "visualization", "technical", "documents"]),
      projectTitle: z.string().min(3), phase: z.string().min(2), task: z.string().min(8), inputsAvailable: z.array(z.string()).default([]),
    },
    outputSchema: specialistWorkOutputSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
    _meta: { ui: { resourceUri: WIDGET_URI } },
  }, async ({ specialist, projectTitle, phase, task, inputsAvailable }) => {
    const role = specialists[specialist];
    return {
      content: [{ type: "text" as const, text: `Prepared a ${role.name.toLowerCase()} work packet for ${projectTitle}.` }],
      structuredContent: {
        projectTitle, phase, role: role.name, task, expectedOutput: role.output, toolGuidance: role.guidance, inputsAvailable,
        missingInputs: inputsAvailable.length ? [] : ["Site/project brief, deliverable format, university guide, and any drawings or faculty feedback."],
        qualityGate: "Return assumptions, sources or evidence, design implications, unresolved risks, and the next handoff.",
      },
    };
  });

  registerAppTool(server, "check_project_readiness", {
    title: "Check project readiness",
    description: "Use this before a review, report submission, board production, or jury to identify missing deliverables and professional-review risks.",
    inputSchema: { reviewStage: z.enum(["concept", "schematic", "report", "boards", "jury"]), completedDeliverables: z.array(z.string()).default([]) },
    outputSchema: readinessOutputSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
    _meta: { ui: { resourceUri: WIDGET_URI } },
  }, async ({ reviewStage, completedDeliverables }) => {
    const required: Record<string, string[]> = {
      concept: ["project problem and objectives", "site response", "space program", "concept diagrams", "massing alternatives"],
      schematic: ["approved space program", "plans and sections", "circulation and accessibility strategy", "environmental strategy", "technical-review log"],
      report: ["university template", "source-backed chapters", "figures and captions", "reference list", "drawing-report consistency check"],
      boards: ["board grid and hierarchy", "legible drawings", "image credits", "key diagrams", "print-size proof"],
      jury: ["final report", "boards/slides", "design narrative", "anticipated questions", "professional-review disclaimers"],
    };
    const normalized = completedDeliverables.map((item) => item.toLowerCase());
    const missing = required[reviewStage].filter((item) => !normalized.some((done) => done.includes(item) || item.includes(done)));
    return {
      content: [{ type: "text" as const, text: missing.length ? `${missing.length} readiness items still need attention.` : "The supplied deliverables cover the baseline readiness checklist." }],
      structuredContent: { reviewStage, required: required[reviewStage], completedDeliverables, missing, professionalChecks: ["Local code and permitting", "Structural design", "MEP coordination", "Fire/life safety", "Cost and constructability"] },
    };
  });

  return server;
}

const port = Number(process.env.PORT ?? "8787");
const MCP_PATH = "/mcp";
createServer(async (req, res) => {
  if (!req.url) return void res.writeHead(400).end("Missing URL");
  const url = new URL(req.url, "http://" + (req.headers.host ?? "localhost"));
  const isMcpRoute = url.pathname === MCP_PATH || url.pathname.startsWith(MCP_PATH + "/");
  if (req.method === "OPTIONS" && isMcpRoute) { res.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS", "Access-Control-Allow-Headers": "content-type, mcp-session-id", "Access-Control-Expose-Headers": "Mcp-Session-Id" }); return void res.end(); }
  if (req.method === "GET" && url.pathname === "/") return void res.writeHead(200, { "content-type": "text/plain" }).end("Architecture Project Swarm MCP server");
  if (isMcpRoute && req.method && new Set(["GET", "POST", "DELETE"]).has(req.method)) {
    res.setHeader("Access-Control-Allow-Origin", "*"); res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");
    const server = createAppServer(); const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on("close", () => { transport.close(); server.close(); });
    try { await server.connect(transport); await transport.handleRequest(req, res); } catch (error) { console.error("Failed to handle MCP request:", error); if (!res.headersSent) res.writeHead(500).end("Internal server error"); }
    return;
  }
  res.writeHead(404).end("Not Found");
}).listen(port, () => console.log(`Architecture Project Swarm MCP server listening on http://localhost:${port}${MCP_PATH}`));
