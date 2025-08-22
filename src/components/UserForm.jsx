import React, { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from '@tanstack/react-form'
import { api } from '../services/api'

const UserForm = () => {
  const queryClient = useQueryClient()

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

  // TanStack Form implementation
  const form = useForm({
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      status: 'active',
      role: 'user'
    },
    onSubmit: async ({ value }) => {
      console.log('Form submitted with values:', value)
      
      try {
        if (isEditMode) {
          // Update existing user
          await api.updateUser(userId, value)
          showSnackbar('User updated successfully!', 'success')
        } else {
          // Create new user
          await api.createUser(value)
          showSnackbar('User created successfully!', 'success')
        }
        
        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: ['users'] })
        
        // Navigate back after a short delay
        setTimeout(() => {
          window.location.href = '/'
        }, 1500)
      } catch (error) {
        showSnackbar(`Error ${isEditMode ? 'updating' : 'creating'} user: ${error.message}`, 'error')
      }
    },
    validators: {
      first_name: (value) => {
        if (!value || value.length < 2) {
          return 'First name must be at least 2 characters'
        }
        return undefined
      },
      last_name: (value) => {
        if (!value || value.length < 2) {
          return 'Last name must be at least 2 characters'
        }
        return undefined
      },
      email: (value) => {
        if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return 'Please enter a valid email address'
        }
        return undefined
      },
      phone: (value) => {
        if (!value || value.length < 10) {
          return 'Phone number must be at least 10 digits'
        }
        return undefined
      }
    }
  })

  // Populate form with existing user data
  useEffect(() => {
    if (existingUser?.data && isEditMode) {
      form.setFieldValue('first_name', existingUser.data.first_name || '')
      form.setFieldValue('last_name', existingUser.data.last_name || '')
      form.setFieldValue('email', existingUser.data.email || '')
      form.setFieldValue('phone', existingUser.data.phone || '')
      form.setFieldValue('status', existingUser.data.status || 'active')
      form.setFieldValue('role', existingUser.data.role || 'user')
    }
  }, [existingUser, isEditMode, form])

  // Snackbar state management
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity })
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
        <form.Provider>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              form.handleSubmit()
            }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* First Name Field */}
              <div className="flex flex-col">
                <label className="text-sm font-medium mb-1">First Name</label>
                <form.Field
                  name="first_name"
                  children={(field) => (
                    <>
                      <input
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                          field.state.meta.errors ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Enter first name"
                      />
                      {field.state.meta.errors && (
                        <span className="text-xs text-red-600 mt-1">
                          {field.state.meta.errors.join(', ')}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              {/* Last Name Field */}
              <div className="flex flex-col">
                <label className="text-sm font-medium mb-1">Last Name</label>
                <form.Field
                  name="last_name"
                  children={(field) => (
                    <>
                      <input
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                          field.state.meta.errors ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Enter last name"
                      />
                      {field.state.meta.errors && (
                        <span className="text-xs text-red-600 mt-1">
                          {field.state.meta.errors.join(', ')}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              {/* Email Field */}
              <div className="flex flex-col">
                <label className="text-sm font-medium mb-1">Email</label>
                <form.Field
                  name="email"
                  children={(field) => (
                    <>
                      <input
                        name={field.name}
                        type="email"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                          field.state.meta.errors ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Enter email address"
                      />
                      {field.state.meta.errors && (
                        <span className="text-xs text-red-600 mt-1">
                          {field.state.meta.errors.join(', ')}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              {/* Phone Field */}
              <div className="flex flex-col">
                <label className="text-sm font-medium mb-1">Phone</label>
                <form.Field
                  name="phone"
                  children={(field) => (
                    <>
                      <input
                        name={field.name}
                        type="text"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                          field.state.meta.errors ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Enter phone number"
                      />
                      {field.state.meta.errors && (
                        <span className="text-xs text-red-600 mt-1">
                          {field.state.meta.errors.join(', ')}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              {/* Status Field */}
              <div className="flex flex-col">
                <label className="text-sm font-medium mb-1">Status</label>
                <form.Field
                  name="status"
                  children={(field) => (
                    <>
                      <select
                        name={field.name}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                          field.state.meta.errors ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="pending">Pending</option>
                      </select>
                      {field.state.meta.errors && (
                        <span className="text-xs text-red-600 mt-1">
                          {field.state.meta.errors.join(', ')}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              {/* Role Field */}
              <div className="flex flex-col">
                <label className="text-sm font-medium mb-1">Role</label>
                <form.Field
                  name="role"
                  children={(field) => (
                    <>
                      <select
                        name={field.name}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        className={`h-10 rounded border px-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                          field.state.meta.errors ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="moderator">Moderator</option>
                      </select>
                      {field.state.meta.errors && (
                        <span className="text-xs text-red-600 mt-1">
                          {field.state.meta.errors.join(', ')}
                        </span>
                      )}
                    </>
                  )}
                />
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
                disabled={form.state.isSubmitting}
              >
                {form.state.isSubmitting 
                  ? (isEditMode ? 'Updating...' : 'Creating...') 
                  : (isEditMode ? 'Update User' : 'Create User')
                }
              </button>
            </div>
          </form>
        </form.Provider>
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
