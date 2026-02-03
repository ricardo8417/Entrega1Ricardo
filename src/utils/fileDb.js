import { promises as fs } from "fs";

export async function readJson(path) {
  try {
    const data = await fs.readFile(path, "utf-8");
    return JSON.parse(data || "[]");
  } catch (err) {
    // Si no existe, lo tratamos como vacío
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

export async function writeJson(path, data) {
  await fs.writeFile(path, JSON.stringify(data, null, 2), "utf-8");
}
