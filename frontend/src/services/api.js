const API_BASE_URL = 'http://localhost:8000'

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  }

  try {
    const response = await fetch(url, config)
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error(`API call failed: ${error.message}`)
    throw error
  }
}

// Scan product by barcode using /analyze endpoint
export async function scanProduct(barcode) {
  return apiCall(`/analyze/${barcode}`)
}

// Get product environmental impact
export async function getProductImpact(productId, category = 'beverages', packaging = 'plastic') {
  return apiCall(`/product-impact/${productId}?category=${category}&packaging=${packaging}`)
}

// Get EcoScore for a product
export async function getEcoScore(productId, category = 'beverages', packaging = 'plastic') {
  return apiCall(`/eco-score/${productId}?category=${category}&packaging=${packaging}`)
}

// Get eco-friendly alternatives
export async function getAlternatives(productId, category = 'beverages') {
  return apiCall(`/alternatives/${productId}?category=${category}`)
}

// Add to user scan history
export async function addToHistory(scan) {
  return apiCall('/user/scan-history', {
    method: 'POST',
    body: JSON.stringify(scan),
  })
}

// Get user dashboard data
export async function getDashboard() {
  return apiCall('/user/dashboard')
}

// Get eco points
export async function getEcoPoints() {
  return apiCall('/user/points')
}

// Add eco points
export async function addEcoPoints(points = 10) {
  return apiCall('/user/eco-points', {
    method: 'POST',
    body: JSON.stringify({ points }),
  })
}

// Search products by name
export async function searchProducts(query) {
  if (!query || query.trim().length < 2) {
    return []
  }
  return apiCall(`/search-products?q=${encodeURIComponent(query)}`)
}

// Get planet impact visualizer data
export async function getPlanetImpact(productId, carbonFootprint = 1.5) {
  return apiCall(`/planet-impact/${productId}?carbon=${carbonFootprint}`)
}
