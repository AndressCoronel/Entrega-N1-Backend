const fs = require('fs');

class ProductManager {
    constructor(path) {
        this.path = path;
    }

    async getProducts() {
        try {
            if (fs.existsSync(this.path)) {
                const data = await fs.promises.readFile(this.path, 'utf-8');
                return JSON.parse(data);
            } else {
                return [];
            }
        } catch (error) {
            return [];
        }
    }

    async addProduct(product) {
        try {
            const products = await this.getProducts();
            
            // Validaciones básicas
            if (!product.title || !product.description || !product.price || !product.code || !product.stock || !product.category) {
                return "Todos los campos son obligatorios";
            }
            // Validar existencia de code
            if (products.some(p => p.code === product.code)) {
                return "El código del producto ya existe";
            }

            const newProduct = {
                id: products.length > 0 ? products[products.length - 1].id + 1 : 1,
                status: true,
                ...product
            };

            products.push(newProduct);
            await fs.promises.writeFile(this.path, JSON.stringify(products, null, 2));
            return newProduct;
        } catch (error) {
            return error;
        }
    }

    async getProductById(id) {
        try {
            const products = await this.getProducts();
            const product = products.find(p => p.id === id);
            return product || null;
        } catch (error) {
            return null;
        }
    }

    async updateProduct(id, updates) {
        try {
            const products = await this.getProducts();
            const index = products.findIndex(p => p.id === id);

            if (index === -1) {
                return null;
            }

            // No permitir modificar el ID
            const { id: _, ...restUpdates } = updates;
            
            // Actualizar
            products[index] = { ...products[index], ...restUpdates };
            
            await fs.promises.writeFile(this.path, JSON.stringify(products, null, 2));
            return products[index];

        } catch (error) {
            return error;
        }
    }

    async deleteProduct(id) {
        try {
            const products = await this.getProducts();
            const index = products.findIndex(p => p.id === id);

            if (index === -1) {
                return null;
            }

            // Eliminar producto
            const deletedProduct = products.splice(index, 1);
            
            await fs.promises.writeFile(this.path, JSON.stringify(products, null, 2));
            return deletedProduct[0];
            
        } catch (error) {
            return error;
        }
    }
}

module.exports = ProductManager;
