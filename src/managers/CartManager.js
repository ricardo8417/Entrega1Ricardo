import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import { readJson, writeJson } from "../utils/fileDb.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class CartManager {
  constructor(filePath = path.join(__dirname, "../data/carts.json")) {
    this.filePath = filePath;
  }

  async getCarts() {
    return await readJson(this.filePath);
  }

  async getCartById(id) {
    const carts = await this.getCarts();
    return carts.find((c) => String(c.id) === String(id)) || null;
  }

  async createCart() {
    const carts = await this.getCarts();

    const newCart = {
      id: crypto.randomUUID(),
      products: [],
    };

    carts.push(newCart);
    await writeJson(this.filePath, carts);

    return newCart;
  }

  async addProductToCart(cartId, productId) {
    const carts = await this.getCarts();
    const cartIndex = carts.findIndex((c) => String(c.id) === String(cartId));
    if (cartIndex === -1) return null;

    const cart = carts[cartIndex];

    // products: [{ product: "id", quantity: number }]
    const itemIndex = cart.products.findIndex(
      (i) => String(i.product) === String(productId),
    );

    if (itemIndex === -1) {
      cart.products.push({ product: String(productId), quantity: 1 });
    } else {
      cart.products[itemIndex].quantity += 1;
    }

    carts[cartIndex] = cart;
    await writeJson(this.filePath, carts);

    return cart;
  }
}
