import { useState, useEffect, useRef } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { searchProducts } from '../services/api'

function ProductSearch({ onSelectProduct }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [loading, setLoading] = useState(false)
  const searchRef = useRef(null)

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchTerm.trim().length >= 2) {
        setLoading(true)
        try {
          const results = await searchProducts(searchTerm)
          setSuggestions(results.slice(0, 10)) // Limit to 10 suggestions
          setShowDropdown(results.length > 0)
        } catch (error) {
          console.error('Search failed:', error)
          setSuggestions([])
          setShowDropdown(false)
        } finally {
          setLoading(false)
        }
      } else {
        setSuggestions([])
        setShowDropdown(false)
      }
    }, 300) // 300ms debounce

    return () => clearTimeout(timer)
  }, [searchTerm])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (product) => {
    setSearchTerm(product.name)
    setShowDropdown(false)
    // Fill the barcode automatically
    if (onSelectProduct) {
      onSelectProduct(product.barcode)
    }
  }

  const handleInputChange = (e) => {
    setSearchTerm(e.target.value)
  }

  return (
    <div className="relative" ref={searchRef}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          {loading ? (
            <Loader2 className="h-5 w-5 text-gray-400 animate-spin" />
          ) : (
            <Search className="h-5 w-5 text-gray-400" />
          )}
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          placeholder="Search for a product..."
          className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-eco-primary focus:outline-none text-lg bg-white"
          onFocus={() => {
            if (suggestions.length > 0) {
              setShowDropdown(true)
            }
          }}
        />
      </div>

      {/* Dropdown Suggestions */}
      {showDropdown && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-80 overflow-y-auto">
          {suggestions.map((product, index) => (
            <button
              key={`${product.barcode}-${index}`}
              onClick={() => handleSelect(product)}
              className="w-full px-4 py-3 text-left hover:bg-green-50 transition-colors border-b border-gray-100 last:border-b-0"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{product.name}</p>
                  <p className="text-sm text-gray-500">{product.category} {product.brand && `• ${product.brand}`}</p>
                </div>
                <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-1 rounded">
                  {product.barcode}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No results message */}
      {searchTerm.trim().length >= 2 && !loading && suggestions.length === 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg p-4 text-center text-gray-500">
          No products found. Try a different search term.
        </div>
      )}
    </div>
  )
}

export default ProductSearch
