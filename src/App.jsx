import { createRootRoute, createRoute, Outlet, Link } from '@tanstack/react-router'
import UsersList from './components/UsersList'
import UserForm from './components/UserForm'
import UserDetail from './components/UserDetail'

function RootLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Enhanced Navigation Bar */}
      <nav className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo and Brand */}
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">T</span>
                </div>
                <h1 className="ml-3 text-xl font-bold text-gray-900">
                  TanStack CRUD
                </h1>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="flex items-center space-x-8">
              <Link 
                to="/" 
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                activeProps={{ className: "text-blue-600 bg-blue-50" }}
              >
                Users
              </Link>
              <Link 
                to="/create" 
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                activeProps={{ className: "text-blue-600 bg-blue-50" }}
              >
                Create User
              </Link>
            </div>

            {/* Right Side - User Info or Actions */}
            <div className="flex items-center">
              <div className="text-sm text-gray-500">
                <span className="hidden sm:inline">Welcome to</span>
                <span className="sm:hidden">Welcome</span>
                <span className="ml-1 font-medium text-blue-600">CRUD App</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="text-center text-sm text-gray-500">
            Built with TanStack Query, Table, Form & Router
          </div>
        </div>
      </footer>
    </div>
  )
}

// Root Route
const rootRoute = createRootRoute({
  component: RootLayout,
})

// Index Route (Users List)
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: UsersList,
})

// Create User Route
const createUserRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/create',
  component: UserForm,
})

// Edit User Route
const editUserRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/edit/$userId',
  component: UserForm,
})

// User Detail Route
const userDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/user/$userId',
  component: UserDetail,
})

// Route Tree
const routeTree = rootRoute.addChildren([
  indexRoute,
  createUserRoute,
  editUserRoute,
  userDetailRoute,
])

export default routeTree
