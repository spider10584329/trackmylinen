'use client';

import { useState, useEffect } from 'react';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface Location {
  id: number;
  customer_id: number;
  name: string;
}

interface Category {
  id: number;
  customer_id: number;
  name: string;
}

interface Status {
  id: number;
  customer_id: number;
  status: string;
}

export default function SettingsPage() {
  const [locationInput, setLocationInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [statusInput, setStatusInput] = useState('');

  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [statuses, setStatuses] = useState<Status[]>([]);

  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const [filteredStatuses, setFilteredStatuses] = useState<Status[]>([]);

  const [loading, setLoading] = useState(true);

  // Modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    type: 'location' | 'category' | 'status' | null;
    id: number | null;
    name: string;
  }>({
    isOpen: false,
    type: null,
    id: null,
    name: ''
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    // Update filtered arrays when main arrays change (after fetch)
    if (locationInput.trim() === '') {
      setFilteredLocations(locations);
    }
  }, [locations, locationInput]);

  useEffect(() => {
    if (categoryInput.trim() === '') {
      setFilteredCategories(categories);
    }
  }, [categories, categoryInput]);

  useEffect(() => {
    if (statusInput.trim() === '') {
      setFilteredStatuses(statuses);
    }
  }, [statuses, statusInput]);

  const fetchAllData = async () => {
    await Promise.all([
      fetchLocations(),
      fetchCategories(),
      fetchStatuses()
    ]);
    setLoading(false);
  };

  const fetchLocations = async () => {
    try {
      const response = await fetch('/api/settings/location');
      if (response.ok) {
        const data = await response.json();
        setLocations(data);
        setFilteredLocations(data);
      }
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/settings/category');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
        setFilteredCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchStatuses = async () => {
    try {
      const response = await fetch('/api/settings/status');
      if (response.ok) {
        const data = await response.json();
        setStatuses(data);
        setFilteredStatuses(data);
      }
    } catch (error) {
      console.error('Error fetching statuses:', error);
    }
  };

  const handleLocationInputChange = (value: string) => {
    setLocationInput(value);
    if (value.trim() === '') {
      setFilteredLocations(locations);
    } else {
      const filtered = locations.filter(location =>
        location.name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredLocations(filtered);
    }
  };

  const handleCategoryInputChange = (value: string) => {
    setCategoryInput(value);
    if (value.trim() === '') {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter(category =>
        category.name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredCategories(filtered);
    }
  };

  const handleStatusInputChange = (value: string) => {
    setStatusInput(value);
    if (value.trim() === '') {
      setFilteredStatuses(statuses);
    } else {
      const filtered = statuses.filter(status =>
        status.status.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredStatuses(filtered);
    }
  };

  const handleAddLocation = async () => {
    if (locationInput.trim()) {
      try {
        const response = await fetch('/api/settings/location', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: locationInput.trim() })
        });
        
        if (response.ok) {
          setLocationInput('');
          await fetchLocations();
        }
      } catch (error) {
        console.error('Error adding location:', error);
      }
    }
  };

  const handleAddCategory = async () => {
    if (categoryInput.trim()) {
      try {
        const response = await fetch('/api/settings/category', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: categoryInput.trim() })
        });
        
        if (response.ok) {
          setCategoryInput('');
          await fetchCategories();
        }
      } catch (error) {
        console.error('Error adding category:', error);
      }
    }
  };

  const handleAddStatus = async () => {
    if (statusInput.trim()) {
      try {
        const response = await fetch('/api/settings/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: statusInput.trim() })
        });
        
        if (response.ok) {
          setStatusInput('');
          await fetchStatuses();
        }
      } catch (error) {
        console.error('Error adding status:', error);
      }
    }
  };

  const handleDeleteLocation = (id: number, name: string) => {
    setDeleteModal({
      isOpen: true,
      type: 'location',
      id,
      name
    });
  };

  const handleDeleteCategory = (id: number, name: string) => {
    setDeleteModal({
      isOpen: true,
      type: 'category',
      id,
      name
    });
  };

  const handleDeleteStatus = (id: number, status: string) => {
    setDeleteModal({
      isOpen: true,
      type: 'status',
      id,
      name: status
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.id || !deleteModal.type) return;

    try {
      const response = await fetch(`/api/settings/${deleteModal.type}?id=${deleteModal.id}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        // Refresh the appropriate list
        switch (deleteModal.type) {
          case 'location':
            await fetchLocations();
            break;
          case 'category':
            await fetchCategories();
            break;
          case 'status':
            await fetchStatuses();
            break;
        }
      }
    } catch (error) {
      console.error(`Error deleting ${deleteModal.type}:`, error);
    } finally {
      setDeleteModal({ isOpen: false, type: null, id: null, name: '' });
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Location Panel */}
        <div className="bg-white rounded-lg shadow p-4 h-[calc(100vh-190px)] flex flex-col lg:col-span-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b border-gray-200 pb-2">Location</h3>
          <div className="mb-3 flex gap-2">
            <input
              type="text"
              value={locationInput}
              onChange={(e) => handleLocationInputChange(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddLocation()}
              placeholder="Enter location"
              className="flex-1 min-w-0 px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button 
              onClick={handleAddLocation}
              className="px-3 py-1.5 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors font-medium whitespace-nowrap"
            >
              ADD
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="text-center text-gray-500 text-sm py-4">Loading...</div>
            ) : locations.length === 0 ? (
              <div className="text-center text-gray-500 text-sm py-4">No locations yet</div>
            ) : filteredLocations.length === 0 ? (
              <div className="text-center text-gray-500 text-sm py-4">No matching locations</div>
            ) : (
              <div className="space-y-2">
                {filteredLocations.map((location) => (
                  <div key={location.id} className="flex items-center justify-between p-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                    <span className="text-sm text-gray-700">{location.name}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {/* TODO: Add edit functionality */}}
                        className="p-1 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="Edit"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteLocation(location.id, location.name)}
                        className="p-1 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Category Panel */}
        <div className="bg-white rounded-lg shadow p-4 h-[calc(100vh-190px)] flex flex-col lg:col-span-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b border-gray-200 pb-2">Category</h3>
          <div className="mb-3 flex gap-2">
            <input
              type="text"
              value={categoryInput}
              onChange={(e) => handleCategoryInputChange(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
              placeholder="Enter category"
              className="flex-1 min-w-0 px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button 
              onClick={handleAddCategory}
              className="px-3 py-1.5 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors font-medium whitespace-nowrap"
            >
              ADD
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="text-center text-gray-500 text-sm py-4">Loading...</div>
            ) : categories.length === 0 ? (
              <div className="text-center text-gray-500 text-sm py-4">No categories yet</div>
            ) : filteredCategories.length === 0 ? (
              <div className="text-center text-gray-500 text-sm py-4">No matching categories</div>
            ) : (
              <div className="space-y-2">
                {filteredCategories.map((category) => (
                  <div key={category.id} className="flex items-center justify-between p-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                    <span className="text-sm text-gray-700">{category.name}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {/* TODO: Add edit functionality */}}
                        className="p-1 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="Edit"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.id, category.name)}
                        className="p-1 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Item Panel - Double Width */}
        <div className="bg-white rounded-lg shadow p-4 h-[calc(100vh-190px)] flex flex-col lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b border-gray-200 pb-2">Item</h3>
          <div className="flex-1 overflow-y-auto">
            {/* Item content will go here */}
          </div>
        </div>

        {/* Status Panel */}
        <div className="bg-white rounded-lg shadow p-4 h-[calc(100vh-190px)] flex flex-col lg:col-span-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b border-gray-200 pb-2">Status</h3>
          <div className="mb-3 flex gap-2">
            <input
              type="text"
              value={statusInput}
              onChange={(e) => handleStatusInputChange(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddStatus()}
              placeholder="Enter status"
              className="flex-1 min-w-0 px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button 
              onClick={handleAddStatus}
              className="px-3 py-1.5 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors font-medium whitespace-nowrap"
            >
              ADD
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="text-center text-gray-500 text-sm py-4">Loading...</div>
            ) : statuses.length === 0 ? (
              <div className="text-center text-gray-500 text-sm py-4">No statuses yet</div>
            ) : filteredStatuses.length === 0 ? (
              <div className="text-center text-gray-500 text-sm py-4">No matching statuses</div>
            ) : (
              <div className="space-y-2">
                {filteredStatuses.map((status) => (
                  <div key={status.id} className="flex items-center justify-between p-2 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                    <span className="text-sm text-gray-700">{status.status}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {/* TODO: Add edit functionality */}}
                        className="p-1 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="Edit"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteStatus(status.id, status.status)}
                        className="p-1 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title={`Delete ${deleteModal.type ? deleteModal.type.charAt(0).toUpperCase() + deleteModal.type.slice(1) : ''}`}
        message={`Are you sure you want to delete "${deleteModal.name}"? This action cannot be undone.`}
        confirmLabel="OK"
        cancelLabel="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, type: null, id: null, name: '' })}
        variant="danger"
      />
    </div>
  );
}