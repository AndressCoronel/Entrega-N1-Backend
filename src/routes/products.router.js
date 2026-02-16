const express = require('express');
const router = express.Router();
const ProductManager = require('../managers/ProductManager');
const path = require('path');

// Instancia del manager
// Ajustar la ruta si es necesario en función de desde dónde se ejecuta app.js
const productManager = new ProductManager(path.join(__dirname, '../data/products.json'));

// GET /api/products/
router.get('/', async (req, res) => {
    try {
        const { limit } = req.query;
        let products = await productManager.getProducts();

        if (limit) {
            products = products.slice(0, parseInt(limit));
        }

        res.json(products);
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// GET /api/products/:pid
router.get('/:pid', async (req, res) => {
    try {
        const pid = parseInt(req.params.pid);
        const product = await productManager.getProductById(pid);

        if (!product) {
            return res.status(404).json({ status: 'error', error: 'Product not found' });
        }

        res.json(product);
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// POST /api/products/
router.post('/', async (req, res) => {
    try {
        const productData = req.body;

        const newProduct = await productManager.addProduct(productData);

        if (typeof newProduct === 'string') {
            // Si devuelve un string es un error de validación
            return res.status(400).json({ status: 'error', error: newProduct });
        }

        res.status(201).json({ status: 'success', payload: newProduct });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// PUT /api/products/:pid
router.put('/:pid', async (req, res) => {
    try {
        const pid = parseInt(req.params.pid);
        const updates = req.body;

        const updatedProduct = await productManager.updateProduct(pid, updates);

        if (!updatedProduct) {
            return res.status(404).json({ status: 'error', error: 'Product not found' });
        }

        res.json({ status: 'success', payload: updatedProduct });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// DELETE /api/products/:pid
router.delete('/:pid', async (req, res) => {
    try {
        const pid = parseInt(req.params.pid);
        const result = await productManager.deleteProduct(pid);

        if (!result) {
            return res.status(404).json({ status: 'error', error: 'Product not found' });
        }

        res.json({ status: 'success', message: 'Product deleted', payload: result });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

module.exports = router;
