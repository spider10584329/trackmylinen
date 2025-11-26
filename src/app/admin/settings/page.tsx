'use client';

export default function SettingsPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Location Panel */}
        <div className="bg-white rounded-lg shadow p-6 h-[calc(100vh-190px)] flex flex-col lg:col-span-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Location</h3>
          <div className="flex-1 overflow-y-auto">
            {/* Location content will go here */}
          </div>
        </div>

        {/* Category Panel */}
        <div className="bg-white rounded-lg shadow p-6 h-[calc(100vh-190px)] flex flex-col lg:col-span-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Category</h3>
          <div className="flex-1 overflow-y-auto">
            {/* Category content will go here */}
          </div>
        </div>

        {/* Item Panel - Double Width */}
        <div className="bg-white rounded-lg shadow p-6 h-[calc(100vh-190px)] flex flex-col lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Item</h3>
          <div className="flex-1 overflow-y-auto">
            {/* Item content will go here */}
          </div>
        </div>

        {/* Status Panel */}
        <div className="bg-white rounded-lg shadow p-6 h-[calc(100vh-190px)] flex flex-col lg:col-span-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Status</h3>
          <div className="flex-1 overflow-y-auto">
            {/* Status content will go here */}
          </div>
        </div>
      </div>
    </div>
  );
}

