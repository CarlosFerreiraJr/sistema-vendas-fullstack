import oracledb from "oracledb";
import "dotenv/config";

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

export async function initPool() {
  await oracledb.createPool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECT_STRING,
    poolMin: Number(process.env.DB_POOL_MIN || 1),
    poolMax: Number(process.env.DB_POOL_MAX || 10),
    poolIncrement: 1
  });

  console.log("Pool Oracle criado.");
}

export async function getConnection() {
  return oracledb.getConnection();
}

export async function closePool() {
  try {
    const pool = oracledb.getPool();
    await pool.close(10);
  } catch {
    // Pool pode ainda não ter sido criado.
  }
}
