import { Link, useNavigate } from 'react-router-dom'
import { Scan, Leaf, TrendingDown, Recycle, ArrowRight, Car, Zap, BarChart3 } from 'lucide-react'

function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-eco-dark via-eco-primary to-eco-dark overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-eco-light rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 animate-fade-in">
              EcoScan
            </h1>
            <p className="text-xl md:text-2xl text-eco-pale mb-8 animate-slide-up">
              Scan products and discover their environmental impact
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/scanner"
                className="inline-flex items-center space-x-2 bg-white text-eco-dark px-8 py-4 rounded-full font-semibold text-lg hover:bg-eco-pale transition-colors animate-slide-up stagger-2"
              >
                <Scan className="h-6 w-6" />
                <span>Start Scanning</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              <button
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center space-x-2 bg-eco-blue text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-blue-600 transition-colors animate-slide-up stagger-3"
              >
                <BarChart3 className="h-6 w-6" />
                <span>View Impact Dashboard</span>
              </button>
            </div>
          </div>
        </div>
        
        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#F9FAFB"/>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How EcoScan Works
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow animate-slide-up stagger-1">
              <div className="w-14 h-14 bg-eco-pale rounded-xl flex items-center justify-center mb-6">
                <Scan className="h-8 w-8 text-eco-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Scan Product
              </h3>
              <p className="text-gray-600">
                Use your camera to scan any product barcode or enter it manually
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow animate-slide-up stagger-2">
              <div className="w-14 h-14 bg-eco-pale rounded-xl flex items-center justify-center mb-6">
                <Leaf className="h-8 w-8 text-eco-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                View Impact
              </h3>
              <p className="text-gray-600">
                See carbon footprint, plastic impact, and get an EcoScore rating
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow animate-slide-up stagger-3">
              <div className="w-14 h-14 bg-eco-pale rounded-xl flex items-center justify-center mb-6">
                <Recycle className="h-8 w-8 text-eco-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Choose Wisely
              </h3>
              <p className="text-gray-600">
                Get eco-friendly alternatives and make better choices for the planet
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Examples Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Understand Your Impact
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Carbon Footprint */}
            <div className="bg-gradient-to-br from-eco-primary to-eco-dark rounded-2xl p-6 text-white">
              <TrendingDown className="h-10 w-10 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Carbon Footprint</h3>
              <p className="text-sm opacity-90 mb-4">
                Measure of greenhouse gas emissions
              </p>
              <div className="text-3xl font-bold">kg CO₂e</div>
            </div>
            
            {/* Plastic Impact */}
            <div className="bg-gradient-to-br from-eco-blue to-blue-600 rounded-2xl p-6 text-white">
              <Recycle className="h-10 w-10 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Plastic Impact</h3>
              <p className="text-sm opacity-90 mb-4">
                Amount of plastic packaging
              </p>
              <div className="text-3xl font-bold">grams</div>
            </div>
            
            {/* Eco Score */}
            <div className="bg-gradient-to-br from-eco-amber to-orange-500 rounded-2xl p-6 text-white">
              <Leaf className="h-10 w-10 mb-4" />
              <h3 className="text-lg font-semibold mb-2">EcoScore</h3>
              <p className="text-sm opacity-90 mb-4">
                Overall environmental rating
              </p>
              <div className="text-3xl font-bold">A - D</div>
            </div>
            
            {/* Planet Impact */}
            <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl p-6 text-white">
              <Car className="h-10 w-10 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Planet Impact</h3>
              <p className="text-sm opacity-90 mb-4">
                Equivalent driving distance
              </p>
              <div className="text-3xl font-bold">km</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-eco-pale">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-eco-dark mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-lg text-gray-700 mb-8">
            Start scanning products today and discover how your choices impact the environment
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/scanner"
              className="inline-flex items-center space-x-2 bg-eco-primary text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-eco-dark transition-colors"
            >
              <Zap className="h-6 w-6" />
              <span>Start Scanning Now</span>
            </Link>
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center space-x-2 bg-eco-blue text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-blue-600 transition-colors"
            >
              <BarChart3 className="h-6 w-6" />
              <span>View Impact Dashboard</span>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-eco-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Leaf className="h-8 w-8 text-eco-primary" />
              <span className="text-xl font-bold">EcoScan</span>
            </div>
            <p className="text-eco-light">
              Making sustainable choices easier for everyone
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default HomePage
