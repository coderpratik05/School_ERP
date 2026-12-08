
import { createServer } from "node:http";
import { handleAsNodeRequest } from "cloudflare:node";

import app from "./index.js";
import { setHyperdriveConnectionString } from "./db.js";

// Create the Express HTTP server.
const server = createServer(app);

// Cloudflare uses this port as an internal routing identifier.
server.listen(8080);

export default {
  async fetch(request, env) {
    // Supply the database connection from Cloudflare Hyperdrive.
    setHyperdriveConnectionString(env.HYPERDRIVE.connectionString);

    // Forward the incoming request to Express.
    return handleAsNodeRequest(8080, request);
  },
};
