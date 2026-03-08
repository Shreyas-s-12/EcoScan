import { useState, useEffect } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { 
  Leaf, Car, Recycle, TrendingDown, 
  ArrowLeft, Save, Loader2, Check,
  TreePine, AlertTriangle
} from 'lucide-react'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import { getProductImpact, getEcoScore, getAlternatives, addToHistory, getPlanetImpact } from '../services/api'

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

function ResultPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [product, setProduct] = useState(null)
  const [impact, setImpact] = useState(null)
  const [ecoScore, setEcoScore] = useState(null)
  const [alternatives, setAlternatives] = useState([])
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState(null)
  const [planetImpact, setPlanetImpact] = useState(null)

  useEffect(() => {
    // Get product from sessionStorage or location state
    const productData = sessionStorage.getItem('currentProduct') 
      ? JSON.parse(sessionStorage.getItem('currentProduct'))
      : location.state?.product

    if (!productData) {
      navigate('/scanner')
      return
    }

    setProduct(productData)
    loadData(productData)
  }, [location, navigate])

  const loadData = async (productData) => {
    setLoading(true)
    try {
      const carbonFootprint = productData.carbon_footprint || 1.5
      const [impactData, scoreData, alternativesData, planetData] = await Promise.all([
        getProductImpact(productData.product_id, productData.category, productData.packaging_type),
        getEcoScore(productData.product_id, productData.category, productData.packaging_type),
        getAlternatives(productData.product_id, productData.category),
        getPlanetImpact(productData.product_id, carbonFootprint)
      ])

      setImpact(impactData)
      setEcoScore(scoreData)
      setAlternatives(alternativesData.alternatives || [])
      setPlanetImpact(planetData)
    } catch (error) {
      console.error('Error loading data:', error)
      // Use impact data from product response directly if API calls fail
      const carbonFootprint = productData.carbon_footprint || 1.5
      if (carbonFootprint !== undefined) {
        setImpact({
          carbon_footprint: carbonFootprint,
          carbon_unit: productData.carbon_unit || 'kg CO2e',
          plastic_impact: productData.plastic_impact,
          plastic_unit: productData.plastic_unit || 'grams',
          recyclable: productData.recyclable ?? true,
          breakdown: {
            farming: carbonFootprint * 0.15,
            manufacturing: carbonFootprint * 0.35,
            transport: carbonFootprint * 0.30,
            packaging: carbonFootprint * 0.20
          }
        })
        
        // Calculate eco score based on the impact data
        const ecoScoreGrade = productData.ecoscore || 'C'
        const colorMap = { 'A': '#22C55E', 'B': '#84CC16', 'C': '#F59E0B', 'D': '#EF4444' }
        const descMap = { 'A': 'Very Eco Friendly', 'B': 'Eco Friendly', 'C': 'Moderate Impact', 'D': 'Harmful' }
        setEcoScore({
          eco_score: ecoScoreGrade,
          color: colorMap[ecoScoreGrade] || '#F59E0B',
          grade_description: descMap[ecoScoreGrade] || 'Moderate Impact',
          carbon_score: 60,
          packaging_score: 50,
          sustainability_score: 55
        })
        
        // Calculate planet impact equivalents locally
        const carbonVal = parseCarbonFootprint(carbonFootprint)
        setPlanetImpact({
          carbon_footprint: carbonVal,
          carbon_unit: 'kg CO2e',
          driving_equivalent_km: (carbonVal / 0.12).toFixed(2),
          trees_needed_per_day: Math.ceil(carbonVal / 0.06),
          lightbulb_hours: Math.round(carbonVal / 0.00005),
          smartphone_charges: Math.round(carbonVal / 0.008)
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const saveScan = async () => {
    if (!product || !ecoScore || !impact) return

    setSaveError(null)
    try {
      await addToHistory({
        product_id: product.product_id,
        product_name: product.name || product.product_name,
        eco_score: product.ecoscore || ecoScore.eco_score,
        carbon_footprint: parseFloat(product.carbon_footprint || impact.carbon_footprint),
        timestamp: new Date().toISOString()
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error('Error saving to history:', error)
      setSaveError('Failed to save product. Please try again.')
      setTimeout(() => setSaveError(null), 3000)
    }
  }

  // Parse carbon footprint from string (e.g., "0.28 kg CO2" -> 0.28)
  const parseCarbonFootprint = (value) => {
    if (!value) return 0.5
    const str = String(value)
    const match = str.match(/[\d.]+/)
    const parsed = match ? parseFloat(match[0]) : 0.5
    return isNaN(parsed) ? 0.5 : parsed
  }

  // Calculate car equivalent (kg CO2 per km = ~0.12)
  const carbonValue = parseCarbonFootprint(impact?.carbon_footprint)
  const carEquivalent = carbonValue ? Math.round((carbonValue / 0.12) * 100) / 100 : 0

  // Calculate tree offset (1 tree absorbs ~0.06 kg CO2 per day)
  const treesNeeded = carbonValue ? Math.ceil(carbonValue / 0.06) : 0

  // Calculate LED light hours (1 hour ~0.00005 kg CO2)
  const ledHours = carbonValue ? Math.round(carbonValue / 0.00005) : 0

  // Calculate smartphone charges (1 charge ~0.008 kg CO2)
  const phoneCharges = carbonValue ? Math.round(carbonValue / 0.008) : 0

  // Chart data for impact breakdown
  const breakdownData = {
    labels: ['Farming', 'Manufacturing', 'Transport', 'Packaging'],
    datasets: [{
      data: impact ? [
        impact.breakdown.farming,
        impact.breakdown.manufacturing,
        impact.breakdown.transport,
        impact.breakdown.packaging
      ] : [0, 0, 0, 0],
      backgroundColor: ['#22C55E', '#0EA5E9', '#F59E0B', '#8B5CF6'],
      borderWidth: 0,
    }]
  }

  const chartOptions = {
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
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-eco-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Analyzing product...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Back Button */}
        <Link
          to="/scanner"
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-eco-primary mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Scan Another</span>
        </Link>

        {/* Product Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          {/* Estimated Product Warning */}
          {(product?.is_estimated || product?.estimated) && (
            <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center space-x-3">
              <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
              <p className="text-amber-800 text-sm">
                Product not found in database. Showing estimated environmental impact.
              </p>
            </div>
          )}
          
          <div className="flex flex-col md:flex-row gap-6">
            {/* Product Image */}
            <div className="w-full md:w-48 h-48 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden">
              {product?.image_url ? (
                <img 
                  src={product.image_url} 
                  alt={product.product_name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <Leaf className="h-16 w-16 text-gray-400" />
              )}
            </div>

            {/* Product Info */}
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {product?.product_name}
              </h1>
              {product?.brand && (
                <p className="text-gray-600 mb-2">{product.brand}</p>
              )}
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                  {product?.category}
                </span>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                  {product?.packaging_type}
                </span>
                {product?.quantity && (
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                    {product.quantity}
                  </span>
                )}
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={saveScan}
              className={`px-6 py-3 rounded-xl font-semibold transition-colors flex items-center space-x-2 ${
                saved 
                  ? 'bg-eco-primary text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {saved ? (
                <>
                  <Check className="h-5 w-5" />
                  <span>Product saved to dashboard.</span>
                </>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  <span>Save</span>
                </>
              )}
            </button>
            {saveError && (
              <p className="text-red-500 text-sm mt-2">{saveError}</p>
            )}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* EcoScore Label */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">EcoScore</h2>
              
              {/* Nutrition-style Label */}
              <div className="eco-label border-2 border-gray-800 rounded-lg p-4">
                <div className="text-center">
                  <div className="text-sm font-bold text-gray-500 mb-1">ENVIRONMENTAL IMPACT</div>
                  <div 
                    className="grade text-7xl font-black"
                    style={{ color: ecoScore?.color }}
                  >
                    {ecoScore?.eco_score}
                  </div>
                  <div 
                    className="text-lg font-semibold mt-1"
                    style={{ color: ecoScore?.color }}
                  >
                    {ecoScore?.grade_description}
                  </div>
                </div>
                
                <div className="divider"></div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold">Carbon Score</span>
                    <span>{ecoScore?.carbon_score}/100</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="font-bold">Packaging Score</span>
                    <span>{ecoScore?.packaging_score}/100</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="font-bold">Sustainability</span>
                    <span>{ecoScore?.sustainability_score}/100</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Impact Metrics */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Environmental Metrics</h2>
              
              <div className="space-y-4">
                {/* Carbon Footprint */}
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="flex items-center space-x-2 text-gray-700">
                      <TrendingDown className="h-5 w-5 text-eco-primary" />
                      <span>Carbon Footprint</span>
                    </span>
                    <span className="font-semibold">
                      {impact?.carbon_footprint} {impact?.carbon_unit}
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full carbon-meter rounded-full transition-all duration-1000"
                      style={{ width: `${Math.min((impact?.carbon_footprint || 0) * 10, 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Plastic Impact */}
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="flex items-center space-x-2 text-gray-700">
                      <Recycle className="h-5 w-5 text-eco-blue" />
                      <span>Plastic Packaging</span>
                    </span>
                    <span className="font-semibold">
                      {impact?.plastic_impact} {impact?.plastic_unit}
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-eco-blue rounded-full transition-all duration-1000"
                      style={{ width: `${Math.min((impact?.plastic_impact || 0) / 5, 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Recyclable */}
                <div className="flex items-center justify-between pt-2">
                  <span className="flex items-center space-x-2 text-gray-700">
                    <Recycle className="h-5 w-5" />
                    <span>Recyclable</span>
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    impact?.recyclable 
                      ? 'bg-eco-pale text-eco-dark' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {impact?.recyclable ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>

            {/* Planet Impact Visualizer */}
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-lg p-6 text-white">
              <h2 className="text-lg font-semibold mb-4">🌍 Planet Impact Visualizer</h2>
              
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center">
                  <Car className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{planetImpact?.driving_equivalent_km || carEquivalent} km</p>
                  <p className="text-gray-400 text-sm">
                    🚗 Equivalent to driving a car
                  </p>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-700">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center">
                    <TreePine className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{planetImpact?.trees_needed_per_day || treesNeeded} trees</p>
                    <p className="text-gray-400 text-sm">
                      🌳 To offset for one day
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Additional WOW metrics */}
              <div className="mt-4 pt-4 border-t border-gray-700">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 rounded-xl p-3">
                    <p className="text-lg font-bold">{planetImpact?.lightbulb_hours || ledHours}</p>
                    <p className="text-gray-400 text-xs">💡 Hours of LED light</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3">
                    <p className="text-lg font-bold">{planetImpact?.smartphone_charges || phoneCharges}</p>
                    <p className="text-gray-400 text-xs">📱 Smartphone charges</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Impact Breakdown Chart */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Impact Breakdown</h2>
              <div className="h-64">
                <Doughnut data={breakdownData} options={chartOptions} />
              </div>
            </div>

            {/* Greener Alternatives */}
            {alternatives.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Greener Alternatives
                </h2>
                <p className="text-gray-600 text-sm mb-4">
                  Consider these eco-friendly alternatives:
                </p>
                
                <div className="space-y-4">
                  {alternatives.map((alt, index) => (
                    <div 
                      key={index}
                      className="border border-gray-200 rounded-xl p-4 hover:border-eco-primary transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {alt.product_name}
                          </h3>
                          {alt.brand && (
                            <p className="text-sm text-gray-600">{alt.brand}</p>
                          )}
                        </div>
                        <div 
                          className="px-3 py-1 rounded-full text-sm font-bold"
                          style={{ 
                            backgroundColor: alt.eco_score === 'A' ? '#DCFCE7' : 
                              alt.eco_score === 'B' ? '#FEF3C7' : '#FEE2E2',
                            color: alt.eco_score === 'A' ? '#22C55E' : 
                              alt.eco_score === 'B' ? '#D97706' : '#EF4444'
                          }}
                        >
                          {alt.eco_score}
                        </div>
                      </div>
                      
                      <div className="mt-3 flex gap-4 text-sm text-gray-600">
                        <span className="flex items-center space-x-1">
                          <TrendingDown className="h-4 w-4" />
                          <span>{alt.carbon_footprint} kg CO₂e</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Recycle className="h-4 w-4" />
                          <span>{alt.plastic_impact}g plastic</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {alternatives.length === 0 && (
              <div className={`rounded-2xl p-6 ${ecoScore?.eco_score === 'A' || ecoScore?.eco_score === 'B' ? 'bg-eco-pale' : 'bg-amber-50 border border-amber-200'}`}>
                <div className="flex items-center space-x-3">
                  {ecoScore?.eco_score === 'A' ? (
                    <>
                      <Leaf className="h-8 w-8 text-eco-primary" />
                      <div>
                        <h3 className="font-semibold text-eco-dark">Excellent choice! 🌱</h3>
                        <p className="text-gray-600 text-sm">
                          This product is very eco-friendly
                        </p>
                      </div>
                    </>
                  ) : ecoScore?.eco_score === 'B' ? (
                    <>
                      <Leaf className="h-8 w-8 text-eco-primary" />
                      <div>
                        <h3 className="font-semibold text-eco-dark">Good choice! 👍</h3>
                        <p className="text-gray-600 text-sm">
                          This product has a low environmental impact
                        </p>
                      </div>
                    </>
                  ) : ecoScore?.eco_score === 'C' ? (
                    <>
                      <AlertTriangle className="h-8 w-8 text-amber-500" />
                      <div>
                        <h3 className="font-semibold text-amber-700">Moderate impact ⚠️</h3>
                        <p className="text-gray-600 text-sm">
                          Consider greener alternatives
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-8 w-8 text-red-500" />
                      <div>
                        <h3 className="font-semibold text-red-700">High environmental impact ❌</h3>
                        <p className="text-gray-600 text-sm">
                          Try eco-friendly alternatives
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dashboard Link */}
        <div className="mt-8 text-center">
          <Link
            to="/dashboard"
            className="inline-flex items-center space-x-2 text-eco-primary hover:text-eco-dark transition-colors"
          >
            <span>View your impact dashboard</span>
            <ArrowLeft className="h-4 w-4 rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ResultPage
