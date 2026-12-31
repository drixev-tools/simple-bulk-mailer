import fastify from "fastify";
import cors from "@fastify/cors";
import { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import { bulkRoute } from "./routes/bulk.route";
import { sendRoute } from "./routes/send.route";
import { settingsRoute } from "./routes/settings.route";

const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

export const buildApp = () => {
  const server = fastify({
    logger: true,
  });

  const corsOrigin = process.env.CORS_ORIGIN;

  server.register(cors, {
    origin: (origin, cb) => {
      if (corsOrigin === "*") {
        cb(null, true);
        return;
      }

      if (!origin) {
        cb(null, true);
        return;
      }

      // Without CORS_ORIGIN, only pages served from this machine are allowed.
      const isAllowed = corsOrigin
        ? corsOrigin.split(",").some((o) => o.trim() === origin)
        : LOCAL_ORIGIN.test(origin);

      if (isAllowed) {
        cb(null, true);
      } else {
        cb(new Error("Not allowed by CORS"), false);
      }
    },

    credentials: false,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Amz-Date",
      "X-Api-Key",
      "X-Amz-Security-Token",
      "X-Amz-User-Agent",
    ],
  });

  server.register(bulkRoute, {prefix: "/api/bulk"});
  server.register(sendRoute, {prefix: "/api/send"});
  server.register(settingsRoute, {prefix: "/api/settings"});

  server.withTypeProvider<TypeBoxTypeProvider>();

  return server;
};
