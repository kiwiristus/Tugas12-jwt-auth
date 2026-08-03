import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  name: '',
  price: '',
  description: '',
  category: '',
  stock: 0,
  isAvailable: true,
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/products');
      setProducts(res.data);
      setError('');
    } catch (err) {
      setError('Gagal memuat data produk.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    };
    try {
      if (editingId) {
        await api.patch(`/api/v1/products/${editingId}`, payload);
      } else {
        await api.post('/api/v1/products', payload);
      }
      resetForm();
      fetchProducts();
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal menyimpan produk.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      price: product.price,
      description: product.description || '',
      category: product.category,
      stock: product.stock,
      isAvailable: product.isAvailable,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus produk ini?')) return;
    try {
      await api.delete(`/api/v1/products/${id}`);
      fetchProducts();
    } catch (err) {
      setError('Gagal menghapus produk.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="page">
      <nav className="navbar">
        <h1>Product App</h1>
        <div className="navbar-right">
          <span>Halo, {user?.name || user?.email}</span>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="content">
        <form className="product-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Edit Produk' : 'Tambah Produk'}</h3>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-row">
            <input
              name="name"
              placeholder="Nama produk"
              value={form.name}
              onChange={handleChange}
              required
            />
            <input
              name="category"
              placeholder="Kategori"
              value={form.category}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-row">
            <input
              type="number"
              name="price"
              placeholder="Harga"
              value={form.price}
              onChange={handleChange}
              min="0"
              required
            />
            <input
              type="number"
              name="stock"
              placeholder="Stok"
              value={form.stock}
              onChange={handleChange}
              min="0"
            />
          </div>
          <textarea
            name="description"
            placeholder="Deskripsi"
            value={form.description}
            onChange={handleChange}
          />
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="isAvailable"
              checked={form.isAvailable}
              onChange={handleChange}
            />
            Tersedia
          </label>

          <div className="form-actions">
            <button type="submit">{editingId ? 'Update' : 'Tambah'}</button>
            {editingId && (
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Batal
              </button>
            )}
          </div>
        </form>

        <div className="product-list">
          <h3>Daftar Produk</h3>
          {loading ? (
            <p>Memuat...</p>
          ) : products.length === 0 ? (
            <p>Belum ada produk.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Kategori</th>
                  <th>Harga</th>
                  <th>Stok</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>Rp {Number(p.price).toLocaleString('id-ID')}</td>
                    <td>{p.stock}</td>
                    <td>{p.isAvailable ? 'Tersedia' : 'Habis'}</td>
                    <td>
                      <button className="btn-small" onClick={() => handleEdit(p)}>
                        Edit
                      </button>
                      <button
                        className="btn-small btn-danger"
                        onClick={() => handleDelete(p.id)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
