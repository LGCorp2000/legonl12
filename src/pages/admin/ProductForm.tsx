import { useEffect, useState, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Theme } from '../../types';

export function ProductForm() {
  const { id } = useParams();
  const { isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [themes, setThemes] = useState<Theme[]>([]);
  const [productIds, setProductIds] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    images: [''],
    theme_id: '',
    age_range: '6-8',
    piece_count: '',
    is_featured: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!isAdmin) {
      navigate('/');
      return;
    }
    loadThemes();
    loadProductIds();
    if (id) loadProduct(id);
  }, [isAdmin, authLoading, id, navigate]);

  const loadThemes = async () => {
    const { data } = await supabase.from('themes').select('*').order('name');
    setThemes(data || []);
  };

  const loadProductIds = async () => {
    const { data } = await supabase.from('products').select('id').order('name');
    if (data) {
      setProductIds(data.map(p => p.id));
    }
  };

  const loadProduct = async (productId: string) => {
    const { data } = await supabase.from('products').select('*').eq('id', productId).maybeSingle();
    if (data) {
      setFormData({
        sku: data.sku,
        name: data.name,
        description: data.description,
        price: data.price.toString(),
        stock_quantity: data.stock_quantity.toString(),
        images: data.images,
        theme_id: data.theme_id,
        age_range: data.age_range,
        piece_count: data.piece_count.toString(),
        is_featured: data.is_featured,
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const productData = {
      sku: formData.sku,
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      stock_quantity: parseInt(formData.stock_quantity),
      images: formData.images.filter(img => img.trim() !== ''),
      theme_id: formData.theme_id,
      age_range: formData.age_range,
      piece_count: parseInt(formData.piece_count),
      is_featured: formData.is_featured,
    };

    if (id) {
      await supabase.from('products').update(productData).eq('id', id);
      setLoading(false);

      const currentIndex = productIds.indexOf(id);
      if (currentIndex !== -1 && currentIndex < productIds.length - 1) {
        const nextProductId = productIds[currentIndex + 1];
        navigate(`/admin/products/edit/${nextProductId}`);
      } else {
        navigate('/admin/products');
      }
    } else {
      await supabase.from('products').insert(productData);
      setLoading(false);
      navigate('/admin/products');
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      setLoading(true);
      await supabase.from('products').delete().eq('id', id);
      navigate('/admin/products');
    }
  };

  if (!isAdmin) return null;

  const currentIndex = id ? productIds.indexOf(id) : -1;
  const hasNext = currentIndex !== -1 && currentIndex < productIds.length - 1;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-900">{id ? 'Edit' : 'Add'} Product</h1>
          {id && productIds.length > 0 && (
            <div className="text-sm text-gray-600">
              Product {currentIndex + 1} of {productIds.length}
              {hasNext && <span className="ml-2 text-blue-600 font-semibold">→ Next after save</span>}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Theme</label>
              <select
                required
                value={formData.theme_id}
                onChange={(e) => setFormData({ ...formData, theme_id: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select theme</option>
                {themes.map((theme) => (
                  <option key={theme.id} value={theme.id}>{theme.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (€)</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
              <input
                type="number"
                required
                value={formData.stock_quantity}
                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pieces</label>
              <input
                type="number"
                required
                value={formData.piece_count}
                onChange={(e) => setFormData({ ...formData, piece_count: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Age Range</label>
            <select
              value={formData.age_range}
              onChange={(e) => setFormData({ ...formData, age_range: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="3-5">3-5</option>
              <option value="6-8">6-8</option>
              <option value="9-11">9-11</option>
              <option value="12-14">12-14</option>
              <option value="15+">15+</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
            <input
              type="url"
              value={formData.images[0]}
              onChange={(e) => setFormData({ ...formData, images: [e.target.value] })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.is_featured}
              onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Featured Product</span>
          </label>

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Saving...' : id ? 'Update Product' : 'Add Product'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
              className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50"
            >
              Cancel
            </button>
            {id && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:bg-gray-400"
              >
                Delete
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
