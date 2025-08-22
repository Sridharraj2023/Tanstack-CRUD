import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'

const UserDetail = () => {
  const queryClient = useQueryClient()
  
  // Get userId directly from URL - more efficient than useState + useEffect
  const pathParts = window.location.pathname.split('/')
  const userId = pathParts[pathParts.length - 1]

  const { data, isLoading, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => api.getUserById(userId),
    enabled: !!userId, // Only run query if userId exists
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      window.location.href = '/'
    },
  })

  const handleBackToUsers = () => {
    window.location.href = '/'
  }

  const handleEditUser = (userId) => {
    window.location.href = `/edit/${userId}`
  }

  // Show loading if no userId or query is loading
  if (!userId || isLoading) {
    return <div className="text-center py-10 text-gray-600">Loading...</div>
  }

  if (error) {
    return (
      <div className="text-center py-10">
        <div className="text-red-600 mb-4">Error: {String(error.message || error)}</div>
        <button 
          onClick={handleBackToUsers}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Back to Users
        </button>
      </div>
    )
  }

  const user = data?.data

  if (!user) {
    return (
      <div className="text-center py-10">
        <div className="text-red-600 mb-4">User not found</div>
        <button 
          onClick={handleBackToUsers}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Back to Users
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button className="px-3 py-2 border rounded hover:bg-gray-50" onClick={handleBackToUsers}>Back to Users</button>
        <h1 className="text-2xl font-semibold">User Detail</h1>
      </div>

      <div className="bg-white rounded shadow p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-gray-500">First Name</div>
            <div className="text-base font-medium">{user.first_name}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Last Name</div>
            <div className="text-base font-medium">{user.last_name}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Email</div>
            <div className="text-base font-medium">{user.email}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Phone</div>
            <div className="text-base font-medium">{user.phone}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Status</div>
            <div className="text-base font-medium">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                user.status === 'active' ? 'bg-green-100 text-green-800' :
                user.status === 'inactive' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {user.status || 'N/A'}
              </span>
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Role</div>
            <div className="text-base font-medium">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {user.role || 'N/A'}
              </span>
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Created</div>
            <div className="text-base font-medium">
              {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Last Updated</div>
            <div className="text-base font-medium">
              {user.updated_at ? new Date(user.updated_at).toLocaleDateString() : 'N/A'}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            className="px-3 py-2 border rounded hover:bg-gray-50"
            onClick={() => handleEditUser(user.id)}
          >
            Edit
          </button>
          <button
            className="px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700"
            onClick={() => deleteMutation.mutate(user.id)}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default UserDetail
