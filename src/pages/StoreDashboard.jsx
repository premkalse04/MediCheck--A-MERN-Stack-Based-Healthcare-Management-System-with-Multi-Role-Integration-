import React, { useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import {
  Store,
  Pill,
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Filter
} from 'lucide-react';
import { mockMedicalStores } from '../data/mockData';

const StoreDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showAddMedicine, setShowAddMedicine] = useState(false);
  const [showAddSale, setShowAddSale] = useState(false);
  const [showManualOrder, setShowManualOrder] = useState(false);

  // Use logged-in user's name, or fallback to mock data
  const userName = user?.name || mockMedicalStores[0]?.name || 'Store';
  const store = mockMedicalStores[0];

  const tabs = [
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'sales', label: 'Sales', icon: TrendingUp },
    { id: 'orders', label: 'Orders', icon: Store }
  ];

  const renderInventory = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-xl font-semibold text-gray-900">Medicine Inventory</h2>
        <div className="flex space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search medicines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">All Types</option>
            <option value="Pain Relief">Pain Relief</option>
            <option value="Vitamin">Vitamin</option>
            <option value="Antibiotic">Antibiotic</option>
            <option value="Prescription">Prescription</option>
          </select>
          <button
            onClick={() => setShowAddMedicine(true)}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Medicine
          </button>
        </div>
      </div>

      {/* Inventory Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Items</p>
              <p className="text-2xl font-bold text-gray-900">{store.medicines.length}</p>
            </div>
            <Package className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Low Stock</p>
              <p className="text-2xl font-bold text-yellow-600">
                {store.medicines.filter(m => m.stock < 20).length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Out of Stock</p>
              <p className="text-2xl font-bold text-red-600">
                {store.medicines.filter(m => m.stock === 0).length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-green-600">
                ${store.medicines.reduce((sum, m) => sum + parseFloat(m.price.replace('$', '')), 0).toFixed(2)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Medicine List */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Medicine
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {store.medicines
                .filter(medicine =>
                  (filterType === 'all' || medicine.type === filterType) &&
                  (searchQuery === '' || medicine.name.toLowerCase().includes(searchQuery.toLowerCase()))
                )
                .map(medicine => (
                  <tr key={medicine.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{medicine.name}</div>
                        <div className="text-sm text-gray-500">{medicine.brand} - {medicine.strength}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {medicine.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{medicine.stock}</div>
                      {medicine.stock < 20 && (
                        <div className="text-xs text-yellow-600">Low stock</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {medicine.price}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {medicine.stock === 0 ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Out of Stock
                        </span>
                      ) : medicine.stock < 20 ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          In Stock
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button className="text-primary-600 hover:text-primary-900">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="text-red-600 hover:text-red-900">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Medicine Modal */}
      {showAddMedicine && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Medicine</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Medicine Name</label>
                  <input type="text" className="input-field" placeholder="Enter medicine name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
                  <input type="text" className="input-field" placeholder="Enter brand name" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Strength</label>
                    <input type="text" className="input-field" placeholder="e.g., 500mg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                    <select className="input-field">
                      <option>Pain Relief</option>
                      <option>Vitamin</option>
                      <option>Antibiotic</option>
                      <option>Prescription</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                    <input type="number" step="0.01" className="input-field" placeholder="0.00" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Stock</label>
                    <input type="number" className="input-field" placeholder="0" />
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowAddMedicine(false)}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button className="flex-1 btn-primary">
                    Add Medicine
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Mock sales data for analytics (in real app, this would come from backend)
  const mockSales = [
    { medicine: 'Paracetamol', brand: 'Tylenol', disease: 'Fever', quantity: 120 },
    { medicine: 'Ibuprofen', brand: 'Advil', disease: 'Pain Relief', quantity: 90 },
    { medicine: 'Vitamin D', brand: 'Nature Made', disease: 'Vitamin Deficiency', quantity: 60 },
    { medicine: 'Amoxicillin', brand: 'Generic', disease: 'Infection', quantity: 40 },
    { medicine: 'Paracetamol', brand: 'Generic', disease: 'Fever', quantity: 80 },
    { medicine: 'Ibuprofen', brand: 'Generic', disease: 'Pain Relief', quantity: 30 },
    { medicine: 'Vitamin D', brand: 'Generic', disease: 'Vitamin Deficiency', quantity: 20 },
  ];

  // Helper to aggregate top items
  function getTopItems(arr, key, topN = 3) {
    const map = {};
    arr.forEach(item => {
      const k = item[key];
      map[k] = (map[k] || 0) + item.quantity;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN)
      .map(([name, qty]) => ({ name, qty }));
  }

  const topMedicines = getTopItems(mockSales, 'medicine');
  const topBrands = getTopItems(mockSales, 'brand');
  const topDiseases = getTopItems(mockSales, 'disease');

  const renderSales = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Sales Analytics</h2>
        <button className="btn-primary" onClick={() => setShowAddSale(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Sales
        </button>
      </div>
      {/* Top Selling Sections */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-md font-semibold mb-2 text-gray-900">Top Selling Medicines</h3>
          <ul className="space-y-1">
            {topMedicines.map(item => (
              <li key={item.name} className="flex justify-between">
                <span>{item.name}</span>
                <span className="font-mono">{item.qty}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3 className="text-md font-semibold mb-2 text-gray-900">Top Selling Brands</h3>
          <ul className="space-y-1">
            {topBrands.map(item => (
              <li key={item.name} className="flex justify-between">
                <span>{item.name}</span>
                <span className="font-mono">{item.qty}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3 className="text-md font-semibold mb-2 text-gray-900">Top Selling Disease Medicines</h3>
          <ul className="space-y-1">
            {topDiseases.map(item => (
              <li key={item.name} className="flex justify-between">
                <span>{item.name}</span>
                <span className="font-mono">{item.qty}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Sales Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Today's Sales</p>
              <p className="text-2xl font-bold text-gray-900">$1,234</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">This Week</p>
              <p className="text-2xl font-bold text-gray-900">$8,567</p>
            </div>
            <TrendingUp className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-gray-900">$32,456</p>
            </div>
            <DollarSign className="w-8 h-8 text-purple-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Orders Today</p>
              <p className="text-2xl font-bold text-gray-900">45</p>
            </div>
            <Package className="w-8 h-8 text-orange-600" />
          </div>
        </div>
      </div>

      {/* Recent Sales */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Sales</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">#ORD-001</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">John Doe</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Paracetamol, Vitamin D</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$18.98</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    Completed
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">#ORD-002</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Jane Smith</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Ibuprofen</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$6.99</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    Pending
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      {/* Add Sale Modal */}
      {showAddSale && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Sale</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Medicine</label>
                  <input type="text" className="input-field" placeholder="Enter medicine name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                  <input type="number" className="input-field" placeholder="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Total Amount</label>
                  <input type="number" step="0.01" className="input-field" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Customer Name</label>
                  <input type="text" className="input-field" placeholder="Enter customer name" />
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowAddSale(false)}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button className="flex-1 btn-primary">
                    Add Sale
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderOrders = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Orders Management</h2>
        <button className="btn-primary" onClick={() => setShowManualOrder(true)}>
          + Add Manual Order
        </button>
      </div>
      {/* Manual Order Modal */}
      {showManualOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add Manual Order</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                <input type="text" className="input-field w-full" placeholder="Enter customer name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Medicines</label>
                <input type="text" className="input-field w-full" placeholder="e.g., Paracetamol, Vitamin D" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount</label>
                <input type="number" step="0.01" className="input-field w-full" placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select className="input-field w-full">
                  <option>Pending</option>
                  <option>Processing</option>
                  <option>Completed</option>
                </select>
              </div>
              <div className="flex space-x-2 mt-4">
                <button className="btn-secondary flex-1" onClick={() => setShowManualOrder(false)}>Cancel</button>
                <button className="btn-primary flex-1" onClick={() => setShowManualOrder(false)}>Add Order</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Pending Orders */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Pending</h3>
            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
              3 orders
            </span>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="font-medium text-gray-900">#ORD-002</p>
              <p className="text-sm text-gray-600">Jane Smith</p>
              <p className="text-sm text-gray-600">Ibuprofen 400mg</p>
              <p className="text-sm font-medium text-gray-900">$6.99</p>
              <button className="mt-2 btn-primary text-sm py-1 px-3">Process</button>
            </div>
          </div>
        </div>

        {/* Processing Orders */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Processing</h3>
            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
              1 order
            </span>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="font-medium text-gray-900">#ORD-003</p>
              <p className="text-sm text-gray-600">Mike Johnson</p>
              <p className="text-sm text-gray-600">Amoxicillin 250mg</p>
              <p className="text-sm font-medium text-gray-900">$8.99</p>
              <button className="mt-2 btn-primary text-sm py-1 px-3">Ready</button>
            </div>
          </div>
        </div>

        {/* Completed Orders */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Completed</h3>
            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
              15 orders
            </span>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="font-medium text-gray-900">#ORD-001</p>
              <p className="text-sm text-gray-600">John Doe</p>
              <p className="text-sm text-gray-600">Paracetamol, Vitamin D</p>
              <p className="text-sm font-medium text-gray-900">$18.98</p>
              <span className="text-xs text-green-600">✓ Delivered</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'inventory':
        return renderInventory();
      case 'sales':
        return renderSales();
      case 'orders':
        return renderOrders();
      default:
        return renderInventory();
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Medical Store Dashboard</h1>
            <p className="text-gray-600 mt-2">Welcome back, {userName}</p>
          </div>

          {/* Tabs */}
          <div className="mb-8">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 overflow-x-auto">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6">
              {renderContent()}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StoreDashboard; 