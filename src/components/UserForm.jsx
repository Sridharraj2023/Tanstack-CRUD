import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'

const UserForm = () => {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    status: 'active',
    role: 'user'
  })
  const [errors, setErrors] = useState({})
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Get userId and detect edit mode directly from URL without useEffect
  const pathParts = window.location.pathname.split('/')
  const isEditMode = pathParts[1] === 'edit' && pathParts[2]
  const userId = isEditMode ? pathParts[2] : null

  // Fetch existing user data if in edit mode
  const { data: existingUser, isLoading: isLoadingUser } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => api.getUserById(userId),
    enabled: isEditMode && !!userId,
  })

  // Populate form with existing user data
  useEffect(() => {
    if (existingUser?.data && isEditMode) {
      setFormData({
        first_name: existingUser.data.first_name || '',
        last_name: existingUser.data.last_name || '',
        email: existingUser.data.email || '',
        phone: existingUser.data.phone || '',
        status: existingUser.data.status || 'active',
        role: existingUser.data.role || 'user'
      })
    }
  }, [existingUser, isEditMode])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.first_name || formData.first_name.length < 2) {
      newErrors.first_name = 'First name must be at least 2 characters'
    }
    if (!formData.last_name || formData.last_name.length < 2) {
      newErrors.last_name = 'Last name must be at least 2 characters'
    }
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }
    if (!formData.phone || formData.phone.length < 10) {
      newErrors.phone = 'Phone number must be at least 10 digits'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    console.log('Form submitted with values:', formData)

    try {
      if (isEditMode) {
        // Update existing user
        await api.updateUser(userId, formData)
        setSnackbar({ open: true, message: 'User updated successfully!', severity: 'success' })
      } else {
        // Create new user
        await api.createUser(formData)
        setSnackbar({ open: true, message: 'User created successfully!', severity: 'success' })
      }
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['users'] })
      
      // Navigate back after a short delay
      setTimeout(() => {
        window.location.href = '/'
      }, 1500)
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: `Error ${isEditMode ? 'updating' : 'creating'} user: ${error.message}`, 
        severity: 'error' 
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Show loading while fetching user data in edit mode
  if (isEditMode && isLoadingUser) {
    return <div className="text-center py-10 text-gray-600">Loading user data...</div>
  }

  return (
    <div>
      <div className="flex items-center mb-6">
        <button
          className="mr-3 text-sm px-3 py-2 border rounded hover:bg-gray-50"
          onClick={() => window.location.href = '/'}
        >
          Back to Users
        </button>
        <h1 className="text-2xl font-semibold">
          {isEditMode ? 'Edit User' : 'Create New User'}
        </h1>
      </div>

      <div className="bg-white rounded-lg shadow p-5">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-sm font-medium mb-1">First Name</label>
              <input
                name="first_name"
                type="text"
                value={formData.first_name}
                onChange={handleInputChange}
                className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${errors.first_name ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter first name"
              />
              {errors.first_name && (
                <span className="text-xs text-red-600 mt-1">{errors.first_name}</span>
              )}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium mb-1">Last Name</label>
              <input
                name="last_name"
                type="text"
                value={formData.last_name}
                onChange={handleInputChange}
                className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${errors.last_name ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter last name"
              />
              {errors.last_name && (
                <span className="text-xs text-red-600 mt-1">{errors.last_name}</span>
              )}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium mb-1">Email</label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter email address"
              />
              {errors.email && (
                <span className="text-xs text-red-600 mt-1">{errors.email}</span>
              )}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium mb-1">Phone</label>
              <input
                name="phone"
                type="text"
                value={formData.phone}
                onChange={handleInputChange}
                className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter phone number"
              />
              {errors.phone && (
                <span className="text-xs text-red-600 mt-1">{errors.phone}</span>
              )}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium mb-1">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${errors.status ? 'border-red-500' : 'border-gray-300'}`}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="pending">Pending</option>
              </select>
              {errors.status && (
                <span className="text-xs text-red-600 mt-1">{errors.status}</span>
              )}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium mb-1">Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${errors.role ? 'border-red-500' : 'border-gray-300'}`}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="moderator">Moderator</option>
              </select>
              {errors.role && (
                <span className="text-xs text-red-600 mt-1">{errors.role}</span>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => window.location.href = '/'}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update User' : 'Create User')}
            </button>
          </div>
        </form>
      </div>

      {/* Snackbar notification */}
      {snackbar.open && (
        <div
          className={`mt-4 text-sm px-3 py-2 rounded ${snackbar.severity === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}
          role="alert"
        >
          {snackbar.message}
        </div>
      )}
    </div>
  )
}

export default UserForm
