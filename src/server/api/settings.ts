import type { FastifyInstance } from "fastify";
import type { SettingsResponse } from "../../shared/types.js";
import { config } from "../config/env.js";

// Read-only view of the server-side settings the client needs to adapt its UI.
// The server still enforces each setting; the client only uses this to avoid offering
// actions that would be rejected.
export async function settingsRoutes(app: FastifyInstance) {
  app.get("/api/settings", async (): Promise<SettingsResponse> => ({
    requireDueDate: config.tasks.requireDueDate,
  }));
}
