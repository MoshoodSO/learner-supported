import { createFileRoute } from "@tanstack/react-router";
import { bootstrapDemo } from "@/lib/admin.functions";

// Temporary one-time setup endpoint; does nothing once staff exist.
export const Route = createFileRoute("/api/public/setup-demo")({
  server: {
    handlers: {
      POST: async () => Response.json(await bootstrapDemo()),
    },
  },
});
