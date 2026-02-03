import { Router } from "express";
import { CartManager } from "../managers/CartManager.js";
import { ProductManager } from "../managers/ProductManager.js";

const router = Router();
const cartManager = new CartManager();
const productManager = new ProductManager();

// POST /api/carts -> crea carrito
router.post("/", async (req, res) => {
  try {
    const cart = await cartManager.createCart();
    res.status(201).json({ status: "success", payload: cart });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

// GET /api/carts/:cid -> lista productos del carrito
router.get("/:cid", async (req, res) => {
  try {
    const cart = await cartManager.getCartById(req.params.cid);
    if (!cart)
      return res
        .status(404)
        .json({ status: "error", error: "Carrito no encontrado" });
    res.json({ status: "success", payload: cart.products });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

// POST /api/carts/:cid/product/:pid -> agrega producto (quantity +1)
router.post("/:cid/product/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;

    // Validar que exista el producto
    const product = await productManager.getProductById(pid);
    if (!product)
      return res
        .status(404)
        .json({ status: "error", error: "Producto no encontrado" });

    const cartUpdated = await cartManager.addProductToCart(cid, pid);
    if (!cartUpdated)
      return res
        .status(404)
        .json({ status: "error", error: "Carrito no encontrado" });

    res.json({ status: "success", payload: cartUpdated });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

export default router;
