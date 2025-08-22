import React, { useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table'
import { api } from '../services/api'

const UsersList = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  
  // Enhanced query with filters and sorting - using TanStack Query's built-in state management
  const { data: usersData, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      console.log('Fetching users...')
      try {
        const result = await api.getUsers()
        console.log('Users fetched successfully:', result)
        return result
      } catch (err) {
        console.error('Error fetching users:', err)
        throw err
      }
    },
    staleTime: 1000 * 60 * 5,
    keepPreviousData: true,
  })

  // Column helper for better column definitions
  const columnHelper = createColumnHelper()

  // Enhanced columns with sorting and filtering - using TanStack Table's built-in features
  const columns = useMemo(
    () => [
      columnHelper.accessor('id', {
        header: 'ID',
        size: 80,
        enableSorting: true,
        enableColumnFilter: false,
      }),
      columnHelper.accessor('first_name', {
        header: 'First Name',
        size: 150,
        enableSorting: true,
        enableColumnFilter: true,
        filterFn: 'includesString',
      }),
      columnHelper.accessor('last_name', {
        header: 'Last Name',
        size: 150,
        enableSorting: true,
        enableColumnFilter: true,
        filterFn: 'includesString',
      }),
      columnHelper.accessor('email', {
        header: 'Email',
        size: 240,
        enableSorting: true,
        enableColumnFilter: true,
        filterFn: 'includesString',
      }),
      columnHelper.accessor('phone', {
        header: 'Phone',
        size: 160,
        enableSorting: true,
        enableColumnFilter: true,
        filterFn: 'includesString',
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        size: 120,
        enableSorting: true,
        enableColumnFilter: true,
        filterFn: 'equals',
        cell: ({ getValue }) => {
          const status = getValue()
          return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              status === 'active' ? 'bg-green-100 text-green-800' :
              status === 'inactive' ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {status || 'N/A'}
            </span>
          )
        },
      }),
      columnHelper.accessor('created_at', {
        header: 'Created',
        size: 140,
        enableSorting: true,
        enableColumnFilter: false,
        cell: ({ getValue }) => {
          const date = getValue()
          return date ? new Date(date).toLocaleDateString() : 'N/A'
        },
      }),
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        enableColumnFilter: false,
        cell: ({ row }) => {
          const user = row.original
          return (
            <div className="flex gap-2 justify-end">
              <button
                className="px-2 py-1 text-sm border rounded hover:bg-gray-50 transition-colors"
                onClick={() => handleViewUser(user.id)}
                title="View"
              >
                View
              </button>
              <button
                className="px-2 py-1 text-sm border rounded hover:bg-gray-50 transition-colors"
                onClick={() => handleEditUser(user.id)}
                title="Edit"
              >
                Edit
              </button>
              <button
                className="px-2 py-1 text-sm rounded bg-red-600 text-white hover:bg-red-700 transition-colors"
                onClick={() => handleDeleteUser(user)}
                title="Delete"
              >
                Delete
              </button>
            </div>
          )
        },
      },
    ],
    []
  )

  // Enhanced table using TanStack Table's built-in state management
  const table = useReactTable({
    data: usersData?.data ?? [],
    columns,
    // TanStack Table manages all state internally
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    // Enable all features
    enableSorting: true,
    enableGlobalFilter: true,
    enableColumnFilters: true,
    enableFilters: true,
    enablePagination: true,
    enableRowSelection: false,
    enableMultiSort: true,
    enableSortingRemoval: true,
    // Default pagination
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
    // Custom filter functions
    globalFilterFn: 'includesString',
    filterFns: {
      includesString: (row, columnId, filterValue) => {
        const value = row.getValue(columnId)
        if (typeof value === 'string') {
          return value.toLowerCase().includes(filterValue.toLowerCase())
        }
        return false
      },
    },
  })

  // Delete mutation using TanStack Query
  const deleteMutation = useMutation({
    mutationFn: (userId) => api.deleteUser(userId),
    onSuccess: () => {
      // Invalidate and refetch users data
      queryClient.invalidateQueries({ queryKey: ['users'] })
      // Show success message (you can implement a toast system here)
      console.log('User deleted successfully')
    },
    onError: (error) => {
      console.error('Error deleting user:', error)
    }
  })

  // Navigation handlers
  const handleViewUser = (userId) => {
    try {
      navigate({ to: `/user/${userId}` })
    } catch (error) {
      console.error('Navigation error:', error)
      window.location.href = `/user/${userId}`
    }
  }

  const handleEditUser = (userId) => {
    try {
      navigate({ to: `/edit/${userId}` })
    } catch (error) {
      console.error('Navigation error:', error)
      window.location.href = `/edit/${userId}`
    }
  }

  // Delete handler
  const handleDeleteUser = (user) => {
    if (window.confirm(`Are you sure you want to delete ${user.first_name} ${user.last_name}?`)) {
      deleteMutation.mutate(user.id)
    }
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="text-center py-20">
        <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-blue-600">
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Loading users...
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="text-center py-20">
        <div className="text-red-600 text-lg font-semibold mb-4">
          Error loading users: {error.message}
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    )
  }

  // Show empty state
  if (!usersData?.data || usersData.data.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-gray-500 text-lg mb-4">
          No users found.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        
        {/* Global Search using TanStack Table's built-in global filter */}
        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Search all fields..."
            value={table.getState().globalFilter ?? ''}
            onChange={(e) => table.setGlobalFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Pagination Test Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-blue-800">
            <strong>Pagination Test:</strong> Current page: {table.getState().pagination.pageIndex + 1}, Rows per page: {table.getState().pagination.pageSize}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => table.setPageIndex(0)}
              className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Go to Page 1
            </button>
            <button
              onClick={() => table.setPageIndex(1)}
              className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Go to Page 2
            </button>
            <button
              onClick={() => table.setPageIndex(2)}
              className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Go to Page 3
            </button>
          </div>
        </div>
        {/* Debug info */}
        <div className="mt-2 text-xs text-blue-700">
          <div>Total users: {usersData?.total || 0}</div>
          <div>Current page data: {table.getRowModel().rows.length} rows</div>
          <div>Page range: {(table.getState().pagination.pageIndex * table.getState().pagination.pageSize) + 1} - {Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, usersData?.total || 0)}</div>
          <div>First user ID on this page: {table.getRowModel().rows[0]?.original?.id || 'N/A'}</div>
          <div>Last user ID on this page: {table.getRowModel().rows[table.getRowModel().rows.length - 1]?.original?.id || 'N/A'}</div>
          <div>Total pages available: {table.getPageCount()}</div>
          <div>Can go to next page: {table.getCanNextPage() ? 'Yes' : 'No'}</div>
          <div>Can go to previous page: {table.getCanPreviousPage() ? 'Yes' : 'No'}</div>
        </div>
        {/* Debug button to show current page data */}
        <div className="mt-2">
          <button
            onClick={() => {
              const currentPageData = table.getRowModel().rows
              console.log('Current page data:', currentPageData.map(row => row.original.id))
              alert(`Current page data: ${currentPageData.map(row => row.original.id).join(', ')}`)
            }}
            className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
          >
            Show Current Page Data
          </button>
          <button
            onClick={() => {
              console.log('Full table state:', {
                pagination: table.getState().pagination,
                globalFilter: table.getState().globalFilter,
                sorting: table.getState().sorting,
                filteredRows: table.getFilteredRowModel().rows.length,
                prePaginationRows: table.getPrePaginationRowModel().rows.length,
                postPaginationRows: table.getRowModel().rows.length,
                pageCount: table.getPageCount()
              })
              alert(`Table state logged to console. Check browser console for details.`)
            }}
            className="px-2 py-1 text-xs bg-purple-600 text-white rounded hover:bg-purple-700 ml-2"
          >
            Log Table State
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th
                      key={header.id}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      style={{ width: header.getSize() }}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <div className="flex items-center gap-2">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                        {header.column.getCanSort() && (
                          <span className="text-gray-400">
                            {{
                              asc: '↑',
                              desc: '↓',
                            }[header.column.getIsSorted()] ?? '↕'}
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {table.getRowModel().rows.map(row => (
                <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* TanStack Table Pagination - Using built-in pagination controls */}
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div className="flex gap-x-2 items-baseline">
              <span className="text-sm text-gray-700">
                Page <span className="font-medium">{table.getState().pagination.pageIndex + 1}</span> of{' '}
                <span className="font-medium">{table.getPageCount()}</span>
              </span>
              <span className="text-sm text-gray-500 ml-2">
                ({table.getFilteredRowModel().rows.length} of {table.getPrePaginationRowModel().rows.length} results)
              </span>
            </div>
            <div className="flex items-center gap-6">
              {/* Rows per page selector using TanStack Table's built-in functionality */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">Show:</span>
                <select
                  value={table.getState().pagination.pageSize}
                  onChange={(e) => {
                    table.setPageSize(Number(e.target.value))
                    table.setPageIndex(0) // Reset to first page when changing page size
                  }}
                  className="px-2 py-1 border border-gray-300 rounded text-sm"
                >
                  {[10, 25, 50, 100].map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>
              
              {/* TanStack Table Pagination - Using built-in navigation */}
              <nav className="flex items-center space-x-2" aria-label="Pagination">
                <button
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="relative inline-flex items-center px-3 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-md"
                >
                  <span className="sr-only">Previous</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
                
                <span className="text-sm text-gray-700 px-3 py-2">
                  Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
                </span>
                
                <button
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="relative inline-flex items-center px-3 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-md"
                >
                  <span className="sr-only">Next</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UsersList
