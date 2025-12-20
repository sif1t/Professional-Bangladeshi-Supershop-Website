import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiArrowLeft, FiEdit2, FiTrash2, FiPlus, FiGrid, FiPackage, FiToggleLeft, FiToggleRight, FiCheckSquare, FiSquare } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { API_URL } from '../../lib/api';

export default function AdminCategories() {
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        parent: '',
        image: ''
    });

    useEffect(() => {
        checkAuth();
        fetchCategories();
    }, []);

    useEffect(() => {
        // Check if there's an edit query parameter to auto-open edit form
        const { edit } = router.query;
        if (edit && categories.length > 0) {
            const categoryToEdit = categories.find(cat => cat._id === edit);
            if (categoryToEdit) {
                handleEdit(categoryToEdit);
                // Scroll to the form
                setTimeout(() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }, 100);
            }
        }
    }, [router.query, categories]);

    const checkAuth = () => {
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user') || '{}');

        if (!token || (user.role !== 'admin' && user.role !== 'super-admin')) {
            router.push('/admin-login');
        }
        setCurrentUser(user);
    };

    const fetchCategories = async () => {
        try {
            const res = await fetch(`${API_URL}/categories?showAll=true`);
            const data = await res.json();

            if (data.success && data.categories) {
                setCategories(data.categories);
                console.log(`Loaded ${data.categories.length} categories`);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            toast.error('Failed to fetch categories');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Auto-generate slug from name
        if (name === 'name') {
            setFormData(prev => ({
                ...prev,
                slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const url = editingId
                ? `${API_URL}/categories/${editingId}`
                : `${API_URL}/categories`;

            const method = editingId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (data.success) {
                toast.success(editingId ? 'Category updated successfully!' : 'Category created successfully!');
                fetchCategories();
                resetForm();
            } else {
                toast.error(data.message || 'Failed to save category');
            }
        } catch (error) {
            console.error('Error saving category:', error);
            toast.error('Failed to save category');
        }
    };

    const handleEdit = (category) => {
        setFormData({
            name: category.name,
            slug: category.slug,
            description: category.description || '',
            parent: category.parent?._id || '',
            image: category.image || ''
        });
        setEditingId(category._id);
        setShowAddForm(true);
    };

    const handleToggleActive = async (id, name, currentStatus) => {
        try {
            const res = await fetch(`${API_URL}/categories/${id}/toggle-active`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message);

                // Notify super admin about the change
                const adminName = currentUser?.name || 'Admin';
                const statusText = currentStatus ? 'deactivated' : 'activated';
                toast.success(`📢 ${adminName} ${statusText} "${name}". Super Admin will be notified.`, {
                    autoClose: 5000,
                    style: {
                        background: '#10b981',
                        color: '#ffffff'
                    }
                });

                fetchCategories();
            } else {
                toast.error(data.message || 'Failed to toggle category status');
            }
        } catch (error) {
            console.error('Error toggling category:', error);
            toast.error('Failed to toggle category status');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
            return;
        }

        try {
            const res = await fetch(`${API_URL}/categories/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            const data = await res.json();

            if (data.success) {
                toast.success('Category deleted successfully!');
                fetchCategories();
            } else {
                toast.error(data.message || 'Failed to delete category');
            }
        } catch (error) {
            console.error('Error deleting category:', error);
            toast.error(error.response?.data?.message || 'Failed to delete category');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            slug: '',
            description: '',
            parent: '',
            image: ''
        });
        setEditingId(null);
        setShowAddForm(false);
    };

    const toggleCategorySelection = (categoryId) => {
        setSelectedCategories(prev => 
            prev.includes(categoryId)
                ? prev.filter(id => id !== categoryId)
                : [...prev, categoryId]
        );
    };

    const toggleSelectAll = () => {
        if (selectedCategories.length === categories.length) {
            setSelectedCategories([]);
        } else {
            setSelectedCategories(categories.map(cat => cat._id));
        }
    };

    const handleBulkAction = async (action) => {
        if (selectedCategories.length === 0) {
            toast.error('Please select at least one category');
            return;
        }

        if (!confirm(`Are you sure you want to ${action} ${selectedCategories.length} categories?`)) {
            return;
        }

        try {
            const res = await fetch(`${API_URL}/categories/bulk-update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    categoryIds: selectedCategories,
                    action: action
                })
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message);
                setSelectedCategories([]);
                fetchCategories();
            } else {
                toast.error(data.message || `Failed to ${action} categories`);
            }
        } catch (error) {
            console.error(`Error ${action}ing categories:`, error);
            toast.error(`Failed to ${action} categories`);
        }
    };

    const parentCategories = categories.filter(cat => !cat.parent);
    const getSubcategories = (parentId) => {
        return categories.filter(cat => cat.parent?._id === parentId);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-lg">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
            <div className="max-w-7xl mx-auto px-3 sm:px-4">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="w-full sm:w-auto">
                            <div className="flex items-center gap-2 sm:gap-3 mb-2">
                                <Link href="/admin">
                                    <button className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors">
                                        <FiArrowLeft className="text-lg sm:text-xl" />
                                    </button>
                                </Link>
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Categories</h1>
                            </div>
                            <p className="text-sm sm:text-base text-gray-600">Manage product categories</p>
                        </div>
                        {!showAddForm && (
                            <button
                                onClick={() => setShowAddForm(true)}
                                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-green-600 text-white text-sm sm:text-base rounded-lg hover:bg-green-700 transition-colors"
                            >
                                <FiPlus />
                                Add Category
                            </button>
                        )}
                    </div>
                </div>

                {/* Add/Edit Form */}
                {showAddForm && (
                    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">
                            {editingId ? 'Edit Category' : 'Add New Category'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Category Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        placeholder="e.g., Vegetables, Dairy Products"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Slug *
                                    </label>
                                    <input
                                        type="text"
                                        name="slug"
                                        value={formData.slug}
                                        onChange={handleInputChange}
                                        placeholder="e.g., vegetables, dairy-products"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    placeholder="Brief description of the category"
                                    rows="3"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Parent Category
                                    </label>
                                    <select
                                        name="parent"
                                        value={formData.parent}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    >
                                        <option value="">None (Main Category)</option>
                                        {parentCategories.map(cat => (
                                            <option key={cat._id} value={cat._id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Image URL
                                    </label>
                                    <input
                                        type="url"
                                        name="image"
                                        value={formData.image}
                                        onChange={handleInputChange}
                                        placeholder="https://example.com/image.jpg"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                                <button
                                    type="submit"
                                    className="px-4 sm:px-6 py-2 bg-green-600 text-white text-sm sm:text-base rounded-lg hover:bg-green-700 transition-colors"
                                >
                                    {editingId ? 'Update Category' : 'Create Category'}
                                </button>
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-4 sm:px-6 py-2 bg-gray-200 text-gray-700 text-sm sm:text-base rounded-lg hover:bg-gray-300 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Categories List */}
                <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg sm:text-xl font-semibold">All Categories ({categories.length})</h2>
                        {selectedCategories.length > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">
                                    {selectedCategories.length} selected
                                </span>
                                <button
                                    onClick={() => handleBulkAction('activate')}
                                    className="px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm font-medium transition-colors"
                                >
                                    Activate Selected
                                </button>
                                <button
                                    onClick={() => handleBulkAction('deactivate')}
                                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium transition-colors"
                                >
                                    Deactivate Selected
                                </button>
                                <button
                                    onClick={() => setSelectedCategories([])}
                                    className="px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm font-medium transition-colors"
                                >
                                    Clear
                                </button>
                            </div>
                        )}
                    </div>

                    {categories.length > 0 && (
                        <div className="mb-4">
                            <button
                                onClick={toggleSelectAll}
                                className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
                            >
                                {selectedCategories.length === categories.length ? (
                                    <FiCheckSquare className="text-green-600" />
                                ) : (
                                    <FiSquare />
                                )}
                                {selectedCategories.length === categories.length ? 'Deselect All' : 'Select All'}
                            </button>
                        </div>
                    )}

                    {categories.length === 0 ? (
                        <div className="text-center py-12">
                            <FiGrid className="mx-auto text-gray-400 text-5xl mb-4" />
                            <p className="text-gray-600 mb-4">No categories found</p>
                            <button
                                onClick={() => setShowAddForm(true)}
                                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                            >
                                Create First Category
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Parent Categories */}
                            {parentCategories.map(parent => {
                                const subcategories = getSubcategories(parent._id);

                                return (
                                    <div key={parent._id} className={`border rounded-lg p-3 sm:p-4 ${!parent.isActive ? 'bg-gray-50 border-gray-300' : 'border-gray-200'}`}>
                                        {/* Parent Category */}
                                        <div className="flex items-start sm:items-center justify-between mb-3 gap-2">
                                            <div className="flex items-start sm:items-center gap-2 sm:gap-3 flex-1 min-w-0">
                                                {/* Checkbox for bulk selection */}
                                                <button
                                                    onClick={() => toggleCategorySelection(parent._id)}
                                                    className="flex-shrink-0 text-gray-600 hover:text-green-600"
                                                >
                                                    {selectedCategories.includes(parent._id) ? (
                                                        <FiCheckSquare className="text-green-600" size={20} />
                                                    ) : (
                                                        <FiSquare size={20} />
                                                    )}
                                                </button>
                                                {/* Active/Inactive Badge */}
                                                <div className="flex-shrink-0">
                                                    <span className={`px-2 py-1 text-xs font-medium rounded ${parent.isActive
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-gray-200 text-gray-700'
                                                        }`}>
                                                        {parent.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </div>
                                                {parent.image ? (
                                                    <img
                                                        src={parent.image}
                                                        alt={parent.name}
                                                        className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-lg flex-shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                        <FiGrid className="text-green-600 text-lg sm:text-xl" />
                                                    </div>
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-sm sm:text-lg font-semibold text-gray-900 truncate">{parent.name}</h3>
                                                    <p className="text-xs sm:text-sm text-gray-500 line-clamp-2">
                                                        {parent.description || 'No description'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-1 sm:gap-2 flex-shrink-0">
                                                <button
                                                    onClick={() => handleEdit(parent)}
                                                    className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <FiEdit2 className="w-4 h-4 sm:w-5 sm:h-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleToggleActive(parent._id, parent.name, parent.isActive)}
                                                    className={`p-1.5 sm:p-2 ${parent.isActive ? 'text-green-600 hover:bg-green-50' : 'text-gray-600 hover:bg-gray-50'} rounded-lg transition-colors`}
                                                    title={parent.isActive ? 'Active' : 'Inactive'}
                                                >
                                                    {parent.isActive ? <FiToggleRight className="w-4 h-4 sm:w-5 sm:h-5" /> : <FiToggleLeft className="w-4 h-4 sm:w-5 sm:h-5" />}
                                                </button>
                                                {currentUser?.role === 'super-admin' && (
                                                    <button
                                                        onClick={() => handleDelete(parent._id)}
                                                        className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Delete"
                                                    >
                                                        <FiTrash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Subcategories */}
                                        {subcategories.length > 0 && (
                                            <div className="ml-6 sm:ml-12 space-y-2 border-l-2 border-gray-200 pl-2 sm:pl-4">
                                                {subcategories.map(sub => (
                                                    <div key={sub._id} className={`flex items-center justify-between py-2 gap-2 rounded px-2 ${!sub.isActive ? 'bg-gray-100' : ''}`}>
                                                        <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
                                                            <button
                                                                onClick={() => toggleCategorySelection(sub._id)}
                                                                className="flex-shrink-0 text-gray-600 hover:text-green-600"
                                                            >
                                                                {selectedCategories.includes(sub._id) ? (
                                                                    <FiCheckSquare className="text-green-600" size={16} />
                                                                ) : (
                                                                    <FiSquare size={16} />
                                                                )}
                                                            </button>
                                                            <span className={`px-1.5 py-0.5 text-xs font-medium rounded ${sub.isActive
                                                                    ? 'bg-green-100 text-green-800'
                                                                    : 'bg-gray-200 text-gray-700'
                                                                }`}>
                                                                {sub.isActive ? 'Active' : 'Inactive'}
                                                            </span>
                                                            <FiPackage className="text-gray-400 flex-shrink-0 w-3 h-3 sm:w-4 sm:h-4" />
                                                            <span className="text-xs sm:text-sm text-gray-700 truncate">{sub.name}</span>
                                                            <span className="text-xs text-gray-400 hidden sm:inline">({sub.slug})</span>
                                                        </div>
                                                        <div className="flex gap-1 sm:gap-2 flex-shrink-0">
                                                            <button
                                                                onClick={() => handleEdit(sub)}
                                                                className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                                title="Edit"
                                                            >
                                                                <FiEdit2 size={14} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleToggleActive(sub._id, sub.name, sub.isActive)}
                                                                className={`p-1 ${sub.isActive ? 'text-green-600 hover:bg-green-50' : 'text-gray-600 hover:bg-gray-50'} rounded transition-colors`}
                                                                title={sub.isActive ? 'Active' : 'Inactive'}
                                                            >
                                                                {sub.isActive ? <FiToggleRight size={14} /> : <FiToggleLeft size={14} />}
                                                            </button>
                                                            {currentUser?.role === 'super-admin' && (
                                                                <button
                                                                    onClick={() => handleDelete(sub._id)}
                                                                    className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                                                                    title="Delete"
                                                                >
                                                                    <FiTrash2 size={14} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                            {/* Orphan Categories (no parent) */}
                            {categories.filter(cat => cat.parent && !categories.find(c => c._id === cat.parent._id)).map(cat => (
                                <div key={cat._id} className={`border rounded-lg p-4 ${!cat.isActive ? 'bg-gray-50 border-gray-300' : 'border-gray-200'}`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => toggleCategorySelection(cat._id)}
                                                className="flex-shrink-0 text-gray-600 hover:text-green-600"
                                            >
                                                {selectedCategories.includes(cat._id) ? (
                                                    <FiCheckSquare className="text-green-600" size={20} />
                                                ) : (
                                                    <FiSquare size={20} />
                                                )}
                                            </button>
                                            <span className={`px-2 py-1 text-xs font-medium rounded ${cat.isActive
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-200 text-gray-700'
                                                }`}>
                                                {cat.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                                <FiPackage className="text-gray-600 text-xl" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-gray-900">{cat.name}</h3>
                                                <p className="text-sm text-gray-500">
                                                    {cat.description || 'No description'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleEdit(cat)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                title="Edit"
                                            >
                                                <FiEdit2 />
                                            </button>
                                            <button
                                                onClick={() => handleToggleActive(cat._id, cat.name, cat.isActive)}
                                                className={`p-2 ${cat.isActive ? 'text-green-600 hover:bg-green-50' : 'text-gray-600 hover:bg-gray-50'} rounded-lg`}
                                                title={cat.isActive ? 'Active' : 'Inactive'}
                                            >
                                                {cat.isActive ? <FiToggleRight /> : <FiToggleLeft />}
                                            </button>
                                            {currentUser?.role === 'super-admin' && (
                                                <button
                                                    onClick={() => handleDelete(cat._id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                    title="Delete"
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
