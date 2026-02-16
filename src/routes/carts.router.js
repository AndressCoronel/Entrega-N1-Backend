const express = require('express');
const router = express.Router();
const CartManager = require('../managers/CartManager');
const ProductManager = require('../managers/ProductManager'); // Para verificar si el producto existe
const path = require('path');

const cartManager = new CartManager(path.join(__dirname, '../data/carts.json'));
const productManager = new ProductManager(path.join(__dirname, '../data/products.json'));

// POST /api/carts/
router.post('/', async (req, res) => {
    try {
        const newCart = await cartManager.createCart();
        res.status(201).json({ status: 'success', payload: newCart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// GET /api/carts/:cid
router.get('/:cid', async (req, res) => {
    try {
        const cid = parseInt(req.params.cid);
        const cart = await cartManager.getCartById(cid);

        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Cart not found' });
        }

        res.json(cart.products); // Solo listar los productos del carrito según consigna
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// POST /api/carts/:cid/product/:pid
router.post('/:cid/product/:pid', async (req, res) => {
    try {
        const cid = parseInt(req.params.cid);
        const pid = parseInt(req.params.pid);

        // Verificar si el producto existe antes de agregarlo
        // Aunque la consigna no lo explicita como requisito indispensable validar la existencia, es buena práctica.
        // Pero si el productManager tiene un método para verificar sin traer todo, mejor.
        // Por ahora intentamos obtenerlo.
        const product = await productManager.getProductById(pid);
        if (!product) {
            return res.status(404).json({ status: 'error', error: 'Product not found' });
        }

        const cart = await cartManager.addProductToCart(cid, pid);

        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Cart not found' });
        }

        res.json({ status: 'success', payload: cart });

    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

module.exports = router;
