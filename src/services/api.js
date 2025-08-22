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
    role: roles[index % statuses.length],
    created_at: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
  }))
}

// For demo purposes, we'll use the enhanced mock data
let users = enhanceMockData([...mockData])

console.log('Enhanced users array initialized with length:', users.length)
console.log('Sample enhanced user:', users[0])

export const api = {
  // Get all users - simplified for TanStack Query
  async getUsers() {
    console.log('getUsers called, users array length:', users.length)
    await delay(500) // Simulate network delay
    const result = { 
      data: users, 
      total: users.length
    }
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
