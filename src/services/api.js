import axios from 'axios'
import mockData from '../MOCK_DATA.json'

// Debug logging
console.log('API Service loaded, mockData:', mockData)
console.log('Mock data length:', mockData?.length)

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// In a real app, this would be your actual API base URL
const API_BASE_URL = 'https://api.example.com'

// Enhance mock data with additional fields for better filtering and sorting
const enhanceMockData = (data) => {
  const statuses = ['active', 'inactive', 'pending']
  const roles = ['user', 'admin', 'moderator']
  
  return data.map((user, index) => ({
    ...user,
    status: statuses[index % statuses.length],
    role: roles[index % roles.length],
    created_at: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
  }))
}

// For demo purposes, we'll use the enhanced mock data
let users = enhanceMockData([...mockData])

console.log('Enhanced users array initialized with length:', users.length)
console.log('Sample enhanced user:', users[0])

export const api = {
  // Get all users
  async getUsers() {
    console.log('getUsers called, users array length:', users.length)
    await delay(500) // Simulate network delay
    const result = { data: users, total: users.length }
    console.log('getUsers returning:', result)
    return result
  },

  // Get user by ID
  async getUserById(id) {
    console.log('getUserById called with id:', id)
    await delay(300)
    const user = users.find(u => u.id === parseInt(id))
    if (!user) {
      throw new Error('User not found')
    }
    return { data: user }
  },

  // Create new user
  async createUser(userData) {
    console.log('createUser called with data:', userData)
    await delay(400)
    const newUser = {
      id: Math.max(...users.map(u => u.id)) + 1,
      ...userData,
      status: userData.status || 'active',
      role: userData.role || 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    users.push(newUser)
    console.log('New user created:', newUser)
    return { data: newUser }
  },

  // Update user
  async updateUser(id, userData) {
    console.log('updateUser called with id:', id, 'and data:', userData)
    await delay(400)
    const index = users.findIndex(u => u.id === parseInt(id))
    if (index === -1) {
      throw new Error('User not found')
    }
    
    users[index] = {
      ...users[index],
      ...userData,
      updated_at: new Date().toISOString()
    }
    
    console.log('User updated:', users[index])
    return { data: users[index] }
  },

  // Delete user
  async deleteUser(id) {
    console.log('deleteUser called with id:', id)
    await delay(300)
    const index = users.findIndex(u => u.id === parseInt(id))
    if (index === -1) {
      throw new Error('User not found')
    }
    
    const deletedUser = users.splice(index, 1)[0]
    console.log('User deleted:', deletedUser)
    return { data: deletedUser }
  },

  // Search users with enhanced filtering
  async searchUsers(query) {
    console.log('searchUsers called with query:', query)
    await delay(300)
    const filtered = users.filter(user => 
      user.first_name.toLowerCase().includes(query.toLowerCase()) ||
      user.last_name.toLowerCase().includes(query.toLowerCase()) ||
      user.email.toLowerCase().includes(query.toLowerCase()) ||
      user.phone.includes(query) ||
      user.status.toLowerCase().includes(query.toLowerCase()) ||
      user.role.toLowerCase().includes(query.toLowerCase())
    )
    const result = { data: filtered, total: filtered.length }
    console.log('searchUsers returning:', result)
    return result
  },

  // Get users with advanced filtering
  async getUsersWithFilters(filters) {
    console.log('getUsersWithFilters called with filters:', filters)
    await delay(300)
    
    let filtered = [...users]
    
    // Apply status filter
    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter(user => user.status === filters.status)
    }
    
    // Apply role filter
    if (filters.role && filters.role !== 'all') {
      filtered = filtered.filter(user => user.role === filters.role)
    }
    
    // Apply date range filter
    if (filters.dateRange && filters.dateRange !== 'all') {
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      
      filtered = filtered.filter(user => {
        const userDate = new Date(user.created_at)
        switch (filters.dateRange) {
          case 'today':
            return userDate >= today
          case 'week':
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
            return userDate >= weekAgo
          case 'month':
            const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate())
            return userDate >= monthAgo
          case 'year':
            const yearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())
            return userDate >= yearAgo
          default:
            return true
        }
      })
    }
    
    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(user => 
        user.first_name.toLowerCase().includes(searchLower) ||
        user.last_name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        user.phone.includes(filters.search) ||
        user.status.toLowerCase().includes(searchLower) ||
        user.role.toLowerCase().includes(searchLower)
      )
    }
    
    const result = { data: filtered, total: filtered.length }
    console.log('getUsersWithFilters returning:', result)
    return result
  }
}

// Export axios instance for real API calls
export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})
