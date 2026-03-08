import { Link, useLocation } from 'react-router-dom'
import { Leaf, Scan, LayoutDashboard, Home } from 'lucide-react'

function Navbar() {
  const location = useLocation()
  
  const isActive = (path) => location.pathname === path
  
  return (
    <nav className="bg-eco-dark text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Leaf className="h-8 w-8 text-eco-primary" />
            <span className="text-xl font-bold">EcoScan</span>
          </Link>
          
          {/* Navigation Links */}
          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                isActive('/') 
                  ? 'bg-eco-primary text-eco-dark' 
                  : 'hover:bg-eco-dark-light'
              }`}
            >
              <Home className="h-5 w-5" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            
            <Link
              to="/scanner"
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                isActive('/scanner') 
                  ? 'bg-eco-primary text-eco-dark' 
                  : 'hover:bg-eco-dark-light'
              }`}
            >
              <Scan className="h-5 w-5" />
              <span className="hidden sm:inline">Scan</span>
            </Link>
            
            <Link
              to="/dashboard"
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${
                isActive('/dashboard') 
                  ? 'bg-eco-primary text-eco-dark' 
                  : 'hover:bg-eco-dark-light'
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
