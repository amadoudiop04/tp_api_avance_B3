const { DatabaseModel } = require('./database.models');

class ProductModel {
    static async getAllProducts() {
        try {
            const query = 'SELECT * FROM product';
            const result = await DatabaseModel.executeQuery(query);
            return result.rows;
        } catch (error) {
            console.error('Error retrieving products:', error);
            throw error;
        }
    }

    static async getProductById(productId) {
        try {
            const query = 'SELECT * FROM product WHERE id = ?';
            const result = await DatabaseModel.executeQuery(query, [productId]);
            return result.rows[0];
        } catch (error) {
            console.error('Error retrieving product by ID:', error);
            throw error;
        }
    }

    static async getProductsPaginated(page = 1, limit = 10, sort = null, filters = {}, fields = null, include = null) {
        try {
            const p = Math.max(1, parseInt(page, 10) || 1);
            const l = Math.max(1, parseInt(limit, 10) || 10);
            const offset = (p - 1) * l;

            const allowedSort = {
                price: 'p.price',
                name: 'p.name',
                created: 'p.created_at'
            };

            const allowedFilters = {
                category: 'p.category_id',
                price_gt: 'p.price',
                price_lt: 'p.price'
            };

            const allowedFieldMap = {
                id: 'p.id',
                name: 'p.name',
                price: 'p.price',
                stock: 'p.stock',
                category: 'p.category_id',
                category_id: 'p.category_id',
                created: 'p.created_at',
                created_at: 'p.created_at'
            };

            const includeCategory = String(include || '').toLowerCase() === 'category';

            let selectCols = ['p.*'];
            if (Array.isArray(fields) && fields.length) {
                const cols = fields
                    .map(f => allowedFieldMap[f.toLowerCase()])
                    .filter(Boolean);
                if (cols.length) {
                    selectCols = Array.from(new Set(cols));
                }
            }

            if (includeCategory) {
                selectCols.push('c.id AS category__id', 'c.name AS category__name');
            }

            const selectClause = selectCols.join(', ');

            const whereParts = [];
            const params = [];

            if (filters && typeof filters === 'object') {
                if (filters.category) {
                    whereParts.push(`${allowedFilters.category} = ?`);
                    params.push(filters.category);
                }
                if (typeof filters.price_gt !== 'undefined') {
                    whereParts.push(`CAST(${allowedFilters.price_gt} AS DECIMAL(12,2)) > ?`);
                    params.push(filters.price_gt);
                }
                if (typeof filters.price_lt !== 'undefined') {
                    whereParts.push(`CAST(${allowedFilters.price_lt} AS DECIMAL(12,2)) < ?`);
                    params.push(filters.price_lt);
                }
            }

            let whereClause = '';
            if (whereParts.length) {
                whereClause = ' WHERE ' + whereParts.join(' AND ');
            }

            let orderClause = '';
            if (sort) {
                const direction = sort.startsWith('-') ? 'DESC' : 'ASC';
                const fieldKey = sort.replace(/^-/, '').toLowerCase();
                if (allowedSort[fieldKey]) {
                    orderClause = ` ORDER BY ${allowedSort[fieldKey]} ${direction}`;
                } else {
                    throw new Error('Invalid sort field');
                }
            }


            const joinClause = includeCategory ? ' LEFT JOIN category c ON p.category_id = c.id' : '';


            const dataQuery = `SELECT ${selectClause} FROM product p${joinClause}${whereClause}${orderClause} LIMIT ? OFFSET ?`;
            const dataParams = params.concat([l, offset]);

            const dataResult = await DatabaseModel.executeQuery(dataQuery, dataParams);


            const rows = dataResult.rows.map(r => {
                if (includeCategory) {
                    const categoryObj = (r.category__id === null && r.category__name === null) ? null : {
                        id: r.category__id,
                        name: r.category__name
                    };
                    delete r.category__id;
                    delete r.category__name;
                    r.category = categoryObj;
                }
                return r;
            });


            const countQuery = `SELECT COUNT(*) as total FROM product p${whereClause}`;
            const countResult = await DatabaseModel.executeQuery(countQuery, params);
            const totalItems = parseInt(countResult.rows[0].total, 10) || 0;
            const totalPages = Math.max(1, Math.ceil(totalItems / l));

            return {
                items: rows,
                totalItems,
                totalPages,
                currentPage: p,
                itemsPerPage: l
            };
        } catch (error) {
            console.error('Error retrieving paginated products:', error);
            throw error;
        }
    }
}
module.exports = { ProductModel };