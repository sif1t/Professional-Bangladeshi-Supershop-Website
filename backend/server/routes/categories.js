const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const ActionLog = require('../models/ActionLog');
const { protect, admin, superAdmin } = require('../middleware/auth');

// @route   GET /api/categories
// @desc    Get all categories with hierarchy
// @access  Public
router.get('/', async (req, res, next) => {
    try {
        const { level, parentId, all, showAll } = req.query;

        // If 'showAll' parameter is true (admin view), show all categories regardless of status
        // Otherwise, only show active categories (public view)
        let query = showAll === 'true' ? {} : { isActive: true };

        // If 'all' parameter is present, return all categories with the query filter
        if (all === 'true' || showAll === 'true') {
            const categories = await Category.find(query)
                .populate('parentCategory', 'name slug')
                .sort({ level: 1, order: 1, name: 1 })
                .lean();

            return res.status(200).json({
                success: true,
                count: categories.length,
                categories,
            });
        }

        if (level) {
            query.level = level;
        }

        if (parentId) {
            query.parentCategory = parentId;
        } else if (!level) {
            // Get only root categories if no level or parent specified
            query.parentCategory = null;
        }

        const categories = await Category.find(query)
            .populate({
                path: 'subcategories',
                match: { isActive: true },
                populate: {
                    path: 'subcategories',
                    match: { isActive: true },
                },
            })
            .sort({ order: 1, name: 1 })
            .lean();

        res.status(200).json({
            success: true,
            count: categories.length,
            categories,
        });
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/categories/tree
// @desc    Get complete category tree
// @access  Public
router.get('/tree', async (req, res, next) => {
    try {
        const buildTree = async (parentId = null) => {
            const categories = await Category.find({
                parentCategory: parentId,
                isActive: true,
            })
                .sort({ order: 1, name: 1 })
                .lean();

            const tree = [];

            for (const category of categories) {
                const children = await buildTree(category._id);
                tree.push({
                    ...category,
                    children: children.length > 0 ? children : undefined,
                });
            }

            return tree;
        };

        const tree = await buildTree();

        res.status(200).json({
            success: true,
            categories: tree,
        });
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/categories/:slug
// @desc    Get single category by slug
// @access  Public
router.get('/:slug', async (req, res, next) => {
    try {
        const category = await Category.findOne({ slug: req.params.slug })
            .populate({
                path: 'subcategories',
                match: { isActive: true },
            })
            .populate('parentCategory', 'name slug')
            .lean();

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found',
            });
        }

        res.status(200).json({
            success: true,
            category,
        });
    } catch (error) {
        next(error);
    }
});

// @route   POST /api/categories
// @desc    Create a new category (Admin only)
// @access  Private/Admin
router.post('/', protect, admin, async (req, res, next) => {
    try {
        const { name, parentCategory, icon, image, description } = req.body;

        // Calculate level based on parent
        let level = 1;
        if (parentCategory) {
            const parent = await Category.findById(parentCategory);
            if (parent) {
                level = parent.level + 1;
            }
        }

        const category = await Category.create({
            name,
            parentCategory: parentCategory || null,
            icon,
            image,
            description,
            level,
        });

        res.status(201).json({
            success: true,
            category,
        });
    } catch (error) {
        next(error);
    }
});

// @route   PUT /api/categories/:id
// @desc    Update a category (Admin only)
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res, next) => {
    try {
        let category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found',
            });
        }

        // If parent is being changed, recalculate level
        if (req.body.parentCategory && req.body.parentCategory !== category.parentCategory) {
            const parent = await Category.findById(req.body.parentCategory);
            if (parent) {
                req.body.level = parent.level + 1;
            }
        }

        category = await Category.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({
            success: true,
            category,
        });
    } catch (error) {
        next(error);
    }
});

// @route   DELETE /api/categories/:id
// @desc    Delete a category (Admin only)
// @access  Private/Admin
// Toggle category active status (Admin can disable/enable)
router.put('/:id/toggle-active', protect, admin, async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found',
            });
        }

        const previousState = category.isActive;
        category.isActive = !category.isActive;
        await category.save();

        // Create action log for super admin
        await ActionLog.create({
            adminId: req.user._id,
            adminName: req.user.name,
            adminEmail: req.user.email,
            action: category.isActive ? 'activate' : 'deactivate',
            resourceType: 'category',
            resourceId: category._id,
            resourceName: category.name,
            message: `${req.user.name} ${category.isActive ? 'activated' : 'deactivated'} category "${category.name}"`,
            previousState: { isActive: previousState },
            newState: { isActive: category.isActive },
        });

        res.json({
            success: true,
            message: category.isActive ? 'Category activated' : 'Category deactivated',
            category,
        });
    } catch (error) {
        next(error);
    }
});

// Delete category (Super Admin only)
router.delete('/:id', protect, superAdmin, async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found',
            });
        }

        // Check if category has subcategories
        const hasSubcategories = await Category.findOne({ parentCategory: req.params.id });
        if (hasSubcategories) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete category with subcategories',
            });
        }

        await category.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Category deleted successfully',
        });
    } catch (error) {
        next(error);
    }
});

// @route   PUT /api/categories/bulk-update
// @desc    Bulk update categories (activate/deactivate multiple)
// @access  Admin
router.put('/bulk-update', protect, admin, async (req, res, next) => {
    try {
        const { categoryIds, action } = req.body;

        if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an array of category IDs'
            });
        }

        if (!action || !['activate', 'deactivate'].includes(action)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid action (activate or deactivate)'
            });
        }

        const isActive = action === 'activate';
        
        // Update all categories
        const result = await Category.updateMany(
            { _id: { $in: categoryIds } },
            { isActive }
        );

        // Create action log for bulk update
        const categories = await Category.find({ _id: { $in: categoryIds } }).select('name');
        const categoryNames = categories.map(cat => cat.name).join(', ');

        await ActionLog.create({
            adminId: req.user._id,
            adminName: req.user.name,
            adminEmail: req.user.email,
            action: action,
            resourceType: 'category',
            resourceId: null, // bulk action, no single resource
            resourceName: `${result.modifiedCount} categories`,
            message: `${req.user.name} ${action}d ${result.modifiedCount} categories: ${categoryNames}`,
            previousState: null,
            newState: { isActive }
        });

        res.status(200).json({
            success: true,
            message: `Successfully ${action}d ${result.modifiedCount} categories`,
            count: result.modifiedCount
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;module.exports = router;
