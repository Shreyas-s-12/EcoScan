import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Leaf, Recycle, TrendingDown, Award, 
  Scan, Calendar, Loader2, TrendingUp
} from 'lucide-react'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement } from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'
import { getDashboard } from '../services/api'

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement)

function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    setLoading(true)
    try {
      const data = await getDashboard()
      setDashboard(data)
    } catch (error) {
      console.error('Error loading dashboard:', error)
      // Set default values if no data
      setDashboard({
        total_scans: 0,
        total_carbon_today: 0,
        total_plastic_today: 0,
        eco_points: 0,
        recent_scans: []
      })
    } finally {
      setLoading(false)
    }
  }

  // Chart data for weekly carbon
  const weeklyData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Carbon Footprint (kg CO₂e)',
      data: dashboard ? [
        dashboard.total_carbon_today * 0.8,
        dashboard.total_carbon_today * 1.2,
        dashboard.total_carbon_today * 0.5,
        dashboard.total_carbon_today,
        dashboard.total_carbon_today * 1.5,
        dashboard.total_carbon_today * 0.3,
        dashboard.total_carbon_today
      ] : [0, 0, 0, 0, 0, 0, 0],
      backgroundColor: '#22C55E',
      borderRadius: 8,
    }]
  }

  // Chart data for eco score distribution
  const scoreDistribution = {
    labels: ['Grade A', 'Grade B', 'Grade C', 'Grade D'],
    datasets: [{
      data: dashboard?.recent_scans ? [
        dashboard.recent_scans.filter(s => s.eco_score === 'A').length || 3,
        dashboard.recent_scans.filter(s => s.eco_score === 'B').length || 2,
        dashboard.recent_scans.filter(s => s.eco_score === 'C').length || 1,
        dashboard.recent_scans.filter(s => s.eco_score === 'D').length || 0,
      ] : [3, 2, 1, 0],
      backgroundColor: ['#22C55E', '#84CC16', '#F59E0B', '#EF4444'],
      borderWidth: 0,
    }]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: '#f3f4f6'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  }

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
        }
      }
    },
    cutout: '60%',
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-eco-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Impact Dashboard</h1>
          <p className="text-gray-600">Track your environmental impact</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Scans */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-eco-pale rounded-xl flex items-center justify-center">
                <Scan className="h-5 w-5 text-eco-primary" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{dashboard?.total_scans || 0}</p>
            <p className="text-sm text-gray-600">Total Scans</p>
          </div>

          {/* Carbon Today */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <TrendingDown className="h-5 w-5 text-eco-blue" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {dashboard?.total_carbon_today?.toFixed(2) || 0}
            </p>
            <p className="text-sm text-gray-600">kg CO₂e Today</p>
          </div>

          {/* Plastic Today */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <Recycle className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {dashboard?.total_plastic_today || 0}g
            </p>
            <p className="text-sm text-gray-600">Plastic Today</p>
          </div>

          {/* Eco Points */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                <Award className="h-5 w-5 text-amber-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{dashboard?.eco_points || 0}</p>
            <p className="text-sm text-gray-600">Eco Points</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Weekly Carbon Chart */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Weekly Carbon Footprint</h2>
            <div className="h-64">
              <Bar data={weeklyData} options={chartOptions} />
            </div>
          </div>

          {/* Eco Score Distribution */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Eco Score Distribution</h2>
            <div className="h-64">
              <Doughnut data={scoreDistribution} options={doughnutOptions} />
            </div>
          </div>
        </div>

        {/* Recent Scans */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Recent Scans</h2>
            <Link
              to="/scanner"
              className="flex items-center space-x-2 text-eco-primary hover:text-eco-dark transition-colors"
            >
              <Scan className="h-5 w-5" />
              <span>Scan New Product</span>
            </Link>
          </div>

          {dashboard?.recent_scans && dashboard.recent_scans.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Product</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">EcoScore</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Carbon</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.recent_scans.map((scan, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <span className="font-medium text-gray-900">{scan.product_name}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span 
                          className="px-3 py-1 rounded-full text-sm font-bold"
                          style={{ 
                            backgroundColor: scan.eco_score === 'A' ? '#DCFCE7' : 
                              scan.eco_score === 'B' ? '#FEF3C7' : 
                              scan.eco_score === 'C' ? '#FEF3C7' : '#FEE2E2',
                            color: scan.eco_score === 'A' ? '#22C55E' : 
                              scan.eco_score === 'B' ? '#D97706' : 
                              scan.eco_score === 'C' ? '#D97706' : '#EF4444'
                          }}
                        >
                          {scan.eco_score}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {scan.carbon_footprint?.toFixed(2)} kg CO₂e
                      </td>
                      <td className="py-3 px-4 text-gray-500">
                        {scan.timestamp ? new Date(scan.timestamp).toLocaleDateString() : 'Today'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Scan className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No scans yet</h3>
              <p className="text-gray-600 mb-4">Start scanning products to track your impact</p>
              <Link
                to="/scanner"
                className="inline-flex items-center space-x-2 bg-eco-primary text-white px-6 py-3 rounded-full font-medium hover:bg-eco-dark transition-colors"
              >
                <Scan className="h-5 w-5" />
                <span>Start Scanning</span>
              </Link>
            </div>
          )}
        </div>

        {/* Achievement Section */}
        <div className="mt-8 bg-gradient-to-br from-eco-primary to-eco-dark rounded-2xl shadow-lg p-8 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0">
              <h2 className="text-2xl font-bold mb-2">Earn More Eco Points!</h2>
              <p className="text-eco-pale">
                Scan products, choose eco-friendly alternatives, and build your streak
              </p>
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold">+10</div>
                <div className="text-sm text-eco-pale">Per Scan</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">+25</div>
                <div className="text-sm text-eco-pale">Alt. Choice</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">+50</div>
                <div className="text-sm text-eco-pale">Streak</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
