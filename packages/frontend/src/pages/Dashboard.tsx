export default function Dashboard() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg p-6">
          <p className="text-sm font-medium text-gray-500 truncate">Total Sales</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">$0</p>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg p-6">
          <p className="text-sm font-medium text-gray-500 truncate">Pending Quotations</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">0</p>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg p-6">
          <p className="text-sm font-medium text-gray-500 truncate">Total Customers</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">0</p>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg p-6">
          <p className="text-sm font-medium text-gray-500 truncate">Pending Deposits</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">$0</p>
        </div>
      </div>
    </div>
  );
}
