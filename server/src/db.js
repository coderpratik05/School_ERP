
import pg from "pg";
import "dotenv/config";

const { Pool, Client } = pg;

// Local development connection
const localPool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === "true"
        ? { rejectUnauthorized: false }
        : undefined,
      max: 10,
    })
  : null;

// Cloudflare Hyperdrive connection
let hyperdriveConnectionString = null;

export function setHyperdriveConnectionString(connectionString) {
  hyperdriveConnectionString = connectionString;
}

// Execute a single query
export async function q(text, params) {
  if (hyperdriveConnectionString) {
    const client = new Client({
      connectionString: hyperdriveConnectionString,
    });

    try {
      await client.connect();
      return await client.query(text, params);
    } finally {
      await client.end();
    }
  }

  if (!localPool) {
    throw new Error("DATABASE_URL is not configured.");
  }

  return localPool.query(text, params);
}

// Execute a transaction
export async function tx(fn) {
  if (hyperdriveConnectionString) {
    const client = new Client({
      connectionString: hyperdriveConnectionString,
    });

    try {
      await client.connect();
      await client.query("BEGIN");

      const result = await fn(client);

      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      await client.end();
    }
  }

  if (!localPool) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const client = await localPool.connect();

  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
