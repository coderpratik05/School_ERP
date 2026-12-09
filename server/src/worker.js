
import { createServer } from "node:http";
import { handleAsNodeRequest } from "cloudflare:node";

import app, { configureWorkerEnv } from "./index.js";
import { setHyperdriveConnectionString } from "./db.js";

// Create the Express HTTP server
const server = createServer(app);

// Cloudflare internal routing port
server.listen(8080);

export default {
  async fetch(request, env) {
    // Configure environment variables
    configureWorkerEnv(env);

    // Configure Hyperdrive database connection
    setHyperdriveConnectionString(
      env.HYPERDRIVE.connectionString
    );

    // Forward request to Express
    return handleAsNodeRequest(8080, request);
  }
};
