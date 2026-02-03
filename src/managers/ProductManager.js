import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import { readJson, writeJson } from "../utils/fileDb.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class ProductManager {
  constructor(filePath = path.join(__dirname, "../data/products.json")) {
    this.filePath = filePath;
  }

  async getProducts() {
    return await readJson(this.filePath);
  }

  async getProductById(id) {
    const products = await this.getProducts();
    return products.find((p) => String(p.id) === String(id)) || null;
  }

  async addProduct(productData) {
    const required = [
      "title",
      "description",
      "code",
      "price",
      "status",
      "stock",
      "category",
      "thumbnails",
    ];
    for (const field of required) {
      if (productData[field] === undefined) {
        throw new Error(`Falta el campo requerido: ${field}`);
      }
    }

    if (!Array.isArray(productData.thumbnails)) {
      throw new Error("thumbnails debe ser un array de strings");
    }

    const products = await this.getProducts();

    // opcional: evitar codes repetidos
    const codeExists = products.some((p) => p.code === productData.code);
    if (codeExists) throw new Error("El code ya existe. Debe ser único.");

    const newProduct = {
      id: crypto.randomUUID(), // autogenerado
      title: String(productData.title),
      description: String(productData.description),
      code: String(productData.code),
      price: Number(productData.price),
      status: Boolean(productData.status),
      stock: Number(productData.stock),
      category: String(productData.category),
      thumbnails: productData.thumbnails.map(String),
    };

    products.push(newProduct);
    await writeJson(this.filePath, products);

    return newProduct;
  }

  async updateProduct(id, updates) {
    const products = await this.getProducts();
    const index = products.findIndex((p) => String(p.id) === String(id));
    if (index === -1) return null;

    // No permitir actualizar el id
    const { id: ignoredId, ...rest } = updates;

    const updated = {
      ...products[index],
      ...rest,
    };

    // normalizaciones mínimas si vienen ciertos campos
    if (updated.price !== undefined) updated.price = Number(updated.price);
    if (updated.stock !== undefined) updated.stock = Number(updated.stock);
    if (updated.status !== undefined) updated.status = Boolean(updated.status);
    if (updated.thumbnails !== undefined) {
      if (!Array.isArray(updated.thumbnails))
        throw new Error("thumbnails debe ser un array");
      updated.thumbnails = updated.thumbnails.map(String);
    }

    products[index] = updated;
    await writeJson(this.filePath, products);
    return updated;
  }

  async deleteProduct(id) {
    const products = await this.getProducts();
    const index = products.findIndex((p) => String(p.id) === String(id));
    if (index === -1) return false;

    products.splice(index, 1);
    await writeJson(this.filePath, products);
    return true;
  }
}
