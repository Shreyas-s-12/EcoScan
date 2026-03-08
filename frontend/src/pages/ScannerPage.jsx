import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Scan, Search, Loader2, X } from 'lucide-react'
import { scanProduct } from '../services/api'
import ProductSearch from '../components/ProductSearch'

// Example barcodes for testing
const EXAMPLE_BARCODES = [
  { code: '5000159484695', name: 'Coca-Cola Classic' },
  { code: '5449000000996', name: 'Coca-Cola Zero' },
  { code: '7622210449283', name: 'Oreo Cookies' },
  { code: '4006381333931', name: 'Haribo Goldbears' },
  { code: '3017620422003', name: 'Nutella Spread' },
  { code: '8000500310427', name: 'Kellogg\'s Corn Flakes' },
  { code: '5000112546414', name: 'Walkers Crisps' },
  { code: '8076809513753', name: 'Barilla Spaghetti' },
  { code: '3228857000166', name: 'Danone Yogurt' },
  { code: '5000159407236', name: 'Fanta Orange' },
]

function ScannerPage() {
  const navigate = useNavigate()
  const [barcode, setBarcode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const lookupProduct = async (barcodeNumber) => {
    if (!barcodeNumber.trim()) {
      setError('Please enter a barcode number')
      return
    }

    setLoading(true)
    setError('')
    
    try {
      const product = await scanProduct(barcodeNumber.trim())
      
      // Store product data in sessionStorage for ResultPage
      sessionStorage.setItem('currentProduct', JSON.stringify(product))
      
      navigate('/result', { 
        state: { 
          product, 
          barcode: barcodeNumber 
        } 
      })
    } catch (err) {
      setError('Product not found. Please try a different barcode.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    lookupProduct(barcode)
  }

  const handleExampleClick = (code) => {
    setBarcode(code)
    lookupProduct(code)
  }

  const handleProductSelect = (code) => {
    setBarcode(code)
    lookupProduct(code)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-eco-dark mb-2">Scan Product</h1>
          <p className="text-gray-600">Search for a product or enter a barcode number</p>
        </div>

        {/* Input Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {/* Product Search */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Search Products
            </label>
            <ProductSearch onSelectProduct={handleProductSelect} />
          </div>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">or enter barcode manually</span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Enter Barcode Number
            </label>
            
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="e.g., 5000159484695"
                  className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-eco-primary focus:outline-none text-lg"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-eco-primary text-white px-8 py-4 rounded-xl font-semibold hover:bg-eco-dark transition-colors disabled:opacity-50 flex items-center space-x-2"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Scan className="h-5 w-5" />
                    <span>Scan Product</span>
                  </>
                )}
              </button>
            </div>
          </form>
          
          {/* Error Message */}
          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-3">
              <X className="h-5 w-5 text-red-500" />
              <p className="text-red-700">{error}</p>
            </div>
          )}
          
          {/* Example Barcodes */}
          <div className="mt-8">
            <p className="text-sm text-gray-500 mb-3">Example barcodes for testing:</p>
            <div className="grid grid-cols-2 gap-2">
              {EXAMPLE_BARCODES.map((item) => (
                <button
                  key={item.code}
                  onClick={() => handleExampleClick(item.code)}
                  disabled={loading}
                  className="px-4 py-2 bg-green-50 text-eco-dark rounded-lg text-sm hover:bg-green-100 transition-colors disabled:opacity-50 text-left"
                >
                  <span className="font-mono text-xs text-gray-500 block">{item.code}</span>
                  <span className="text-xs">{item.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-eco-pale rounded-2xl p-6">
          <h3 className="font-semibold text-eco-dark mb-3">How to use:</h3>
          <ol className="space-y-2 text-gray-700">
            <li className="flex items-start space-x-2">
              <span className="font-semibold text-eco-primary">1.</span>
              <span>Enter the barcode number in the input field above</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="font-semibold text-eco-primary">2.</span>
              <span>Click "Scan Product" to look up the product</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="font-semibold text-eco-primary">3.</span>
              <span>View the environmental impact information</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="font-semibold text-eco-primary">4.</span>
              <span>Use the example barcodes above to test the demo</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  )
}

export default ScannerPage
