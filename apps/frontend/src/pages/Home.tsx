import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Input, 
  Select, 
  Tag, 
  Button, 
  Modal, 
  Form, 
  InputNumber, 
  notification, 
  Spin,
  Empty
} from 'antd';
import { 
  SearchOutlined, 
  PlusOutlined, 
  ShoppingCartOutlined, 
  EyeOutlined,
  FireOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { productService, CreateProductDto } from '@services/productService';
import { Product } from '@services/apiClient';
import { useCartStore } from '@store/cartStore';
import { useAuthStore } from '@store/authStore';

const { Search } = Input;
const { Option } = Select;

const CATEGORIES = ["All", "Tech", "Peripherals", "Audio", "Apparel"];

const Home: React.FC = () => {
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);
  const { user } = useAuthStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('none');

  // Admin Modal
  const [adminModalVisible, setAdminModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [submittingProduct, setSubmittingProduct] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await productService.getAllProducts();
      if (response.success && response.data) {
        setProducts(response.data);
        setFilteredProducts(response.data);
      }
    } catch (err) {
      notification.error({
        message: 'Load Catalog Failed',
        description: 'Could not fetch products list from API Gateway.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Filter and Sort Handler
  useEffect(() => {
    let result = [...products];

    // Search query filter
    if (searchQuery.trim() !== '') {
      result = result.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Sort order
    if (sortBy === 'priceAsc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceDesc') {
      result.sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(result);
  }, [products, searchQuery, selectedCategory, sortBy]);

  const handleAddToCart = async (e: React.MouseEvent, product: Product) => {
    e.stopPropagation(); // Avoid navigating to details page
    if (product.stock <= 0) {
      notification.warning({
        message: 'Out of Stock',
        description: 'This product is currently out of stock.',
      });
      return;
    }
    const success = await addItem(product, 1);
    if (success) {
      notification.success({
        message: 'Added to Cart',
        description: `${product.name} has been added to your shopping cart.`,
        placement: 'bottomRight',
        duration: 2,
      });
    }
  };

  const handleCreateProduct = async (values: CreateProductDto) => {
    setSubmittingProduct(true);
    try {
      const response = await productService.createProduct(values);
      if (response.success && response.data) {
        notification.success({
          message: 'Product Created',
          description: `${response.data.name} was successfully added to inventory!`,
        });
        setAdminModalVisible(false);
        form.resetFields();
        // Reload products list
        loadProducts();
      }
    } catch (err: any) {
      notification.error({
        message: 'Create Product Failed',
        description: err.message || 'An error occurred while communicating with product-service.',
      });
    } finally {
      setSubmittingProduct(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Promotional Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-violet-600 to-indigo-700 text-white shadow-lg p-8 sm:p-12 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="space-y-4 max-w-xl text-center md:text-left">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/30 text-violet-100 uppercase tracking-wide">
            <FireOutlined /> High Tech Summer Deals
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Elevate Your Digital Workspace
          </h1>
          <p className="text-slate-200 text-sm sm:text-base font-medium">
            Explore our curated catalog of ultra-premium developer gear. Fast shipping, secure payments, and Redis-cached performance.
          </p>
        </div>
        <div className="flex-shrink-0 animate-bounce duration-[4000ms] ease-in-out">
          <div className="w-48 h-48 bg-white/10 rounded-full border border-white/20 flex items-center justify-center backdrop-blur-md shadow-2xl relative">
            <ShoppingCartOutlined className="text-7xl text-white opacity-90" />
            <div className="absolute top-2 right-2 w-4 h-4 bg-violet-400 rounded-full animate-ping"></div>
          </div>
        </div>
      </div>

      {/* Catalog Search, Filter, Sort and Admin Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-stretch sm:items-center">
          <Search
            placeholder="Search products..."
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-80"
          />
          <Select
            size="large"
            value={sortBy}
            onChange={setSortBy}
            className="w-full sm:w-48"
            placeholder="Sort by"
          >
            <Option value="none">No Sorting</Option>
            <Option value="priceAsc">Price: Low to High</Option>
            <Option value="priceDesc">Price: High to Low</Option>
          </Select>
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto items-center">
          {CATEGORIES.map(category => (
            <Tag
              key={category}
              className={`px-4 py-1.5 rounded-full text-sm cursor-pointer border-slate-200 hover:border-violet-500 font-medium transition-all duration-200 select-none ${
                selectedCategory === category
                  ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600'
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Tag>
          ))}

          {/* Admin Create Product Access */}
          {user?.role === 'ADMIN' && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={() => setAdminModalVisible(true)}
              className="ml-auto sm:ml-4 flex items-center gap-1 bg-violet-600 hover:bg-violet-500 text-white rounded-full font-semibold border-none"
            >
              <SettingOutlined /> Create Product
            </Button>
          )}
        </div>
      </div>

      {/* Catalog Grid View */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-4">
          <Spin size="large" />
          <span className="text-slate-500 font-medium animate-pulse">Loading developer workspace catalog...</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 py-16 flex justify-center">
          <Empty description="No products found matching your search parameters." />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => navigate(`/products/${product.id}`)}
              className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden cursor-pointer premium-card flex flex-col h-full"
            >
              {/* Product Image Cover */}
              <div className="h-56 overflow-hidden relative bg-slate-100 flex items-center justify-center">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 text-[10px] font-bold bg-white/95 text-slate-800 uppercase tracking-widest rounded-full shadow-sm">
                    {product.category}
                  </span>
                </div>
                {product.stock <= 0 && (
                  <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center">
                    <span className="px-4 py-1.5 text-xs font-bold text-white uppercase tracking-widest bg-red-600 rounded-lg">
                      Out of Stock
                    </span>
                  </div>
                )}
              </div>

              {/* Card Meta Content */}
              <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 tracking-tight leading-snug hover:text-violet-600 transition-colors line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-sm text-slate-500 line-clamp-2 mt-2 leading-relaxed font-normal">
                    {product.description}
                  </p>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                      Price
                    </span>
                    <span className="text-2xl font-black text-violet-600">
                      ${product.price.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      icon={<EyeOutlined />}
                      shape="circle"
                      className="border-slate-200 hover:border-violet-500 text-slate-500 hover:text-violet-600"
                    />
                    <Button
                      type="primary"
                      icon={<ShoppingCartOutlined />}
                      disabled={product.stock <= 0}
                      onClick={(e) => handleAddToCart(e, product)}
                      className="flex items-center gap-1 font-semibold"
                    >
                      Buy
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admin Panel: Add New Product Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-violet-600 font-bold border-b border-slate-100 pb-3">
            <PlusOutlined className="text-lg" />
            <span>Create New Catalog Item (Admin)</span>
          </div>
        }
        open={adminModalVisible}
        onCancel={() => setAdminModalVisible(false)}
        footer={null}
        destroyOnClose
        className="rounded-2xl overflow-hidden"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateProduct}
          requiredMark={false}
          size="large"
          className="mt-4"
        >
          <Form.Item
            name="name"
            label="Product Name"
            rules={[{ required: true, message: 'Please input product name!' }]}
          >
            <Input placeholder="e.g. Mechanical Keyboard Pro" className="rounded-lg" />
          </Form.Item>

          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true, message: 'Please select a category!' }]}
          >
            <Select placeholder="Select Category" className="rounded-lg">
              {CATEGORIES.slice(1).map(c => (
                <Option key={c} value={c}>{c}</Option>
              ))}
            </Select>
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="price"
              label="Price ($)"
              rules={[{ required: true, message: 'Please input product price!' }]}
            >
              <InputNumber min={0.01} step={0.01} className="w-full rounded-lg" placeholder="199.99" />
            </Form.Item>

            <Form.Item
              name="stock"
              label="Initial Inventory"
              rules={[{ required: true, message: 'Please input initial inventory!' }]}
            >
              <InputNumber min={0} step={1} className="w-full rounded-lg" placeholder="25" />
            </Form.Item>
          </div>

          <Form.Item
            name="imageUrl"
            label="Image URL"
            rules={[{ type: 'url', message: 'Please enter a valid URL' }]}
          >
            <Input placeholder="https://images.unsplash.com/..." className="rounded-lg" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description Details"
            rules={[{ required: true, message: 'Please input product description!' }]}
          >
            <Input.TextArea rows={4} placeholder="Detailed product specifications..." className="rounded-lg" />
          </Form.Item>

          <Form.Item className="mb-0 flex justify-end gap-2 pt-4">
            <Button onClick={() => setAdminModalVisible(false)} className="rounded-lg">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submittingProduct}
              className="bg-violet-600 hover:bg-violet-500 rounded-lg"
            >
              Create Item
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Home;
