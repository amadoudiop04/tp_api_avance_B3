const { Router } = require('express');
const { ProductModel } = require('../models/product.models');
const { authenticate } = require('../middleware/auth.middleware');

const router = Router();

router.get('/products', authenticate, async (req, res) => {
    try {
        const { page = '1', limit = '10', sort, fields, include } = req.query;
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);

        if (Number.isNaN(pageNum) || Number.isNaN(limitNum) || pageNum < 1 || limitNum < 1) {
            return res.status(400).json({ error: 'Invalid pagination parameters' });
        }

        if (sort && !/^-?(price|name|created)$/i.test(sort)) {
            return res.status(400).json({ error: 'Invalid sort parameter. Use price|name|created with optional - prefix for DESC.' });
        }


        let fieldsArray = null;
        if (typeof fields !== 'undefined' && fields !== '') {
            fieldsArray = fields.split(',').map(f => f.trim()).filter(Boolean);
            const allowedFieldNames = ['id', 'name', 'price', 'stock', 'category', 'category_id', 'created', 'created_at'];
            const invalid = fieldsArray.some(f => !allowedFieldNames.includes(f.toLowerCase()));
            if (invalid) return res.status(400).json({ error: 'Invalid fields parameter. Allowed: id,name,price,stock,category,created' });
        }

        const filters = {};
        if (req.query.category) {
            filters.category = String(req.query.category);
        }
        if (typeof req.query.price_gt !== 'undefined') {
            const v = Number(req.query.price_gt);
            if (Number.isNaN(v)) return res.status(400).json({ error: 'price_gt must be a number' });
            filters.price_gt = v;
        }
        if (typeof req.query.price_lt !== 'undefined') {
            const v = Number(req.query.price_lt);
            if (Number.isNaN(v)) return res.status(400).json({ error: 'price_lt must be a number' });
            filters.price_lt = v;
        }

        if (typeof include !== 'undefined' && include !== '' && !/^category$/i.test(include)) {
            return res.status(400).json({ error: 'Invalid include parameter. Allowed: category' });
        }
        const paginated = await ProductModel.getProductsPaginated(pageNum, limitNum, sort, filters, fieldsArray, include);
        res.json(paginated);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve products', details: error.message });
    }
});

router.get('/products/:id', authenticate, async (req, res) => {
    try {
        const productId = req.params.id;
        const product = await ProductModel.getProductById(productId);
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ error: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve product' });
    }
});

module.exports = router;