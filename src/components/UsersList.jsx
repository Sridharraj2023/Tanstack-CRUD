import React, { useState, useMemo, useEffect } from 'react'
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
  
  // State for filtering and sorting
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    role: 'all',
    dateRange: 'all'
  })
  const [sorting, setSorting] = useState([])
  const [globalFilter, setGlobalFilter] = useState('')
  
  // Pagination state
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  
  // UI state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState(null)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [showFilters, setShowFilters] = useState(false)

  // Enhanced query with filters and sorting
  const { data: usersData, isLoading, error } = useQuery({
    queryKey: ['users', filters, sorting, page, rowsPerPage],
    queryFn: async () => {
      console.log('Fetching users with filters:', filters, 'sorting:', sorting)
      try {
        // Use advanced filtering API if any filters are applied
        const hasActiveFilters = Object.values(filters).some(v => v !== 'all') || filters.search
        const result = hasActiveFilters 
          ? await api.getUsersWithFilters(filters)
          : await api.getUsers()
        console.log('Users fetched successfully:', result)
        return result
      } catch (err) {
        console.error('Error fetching users:', err)
        throw err
      }
    },
    staleTime: 1000 * 60 * 5,
    keepPreviousData: true, // Keep previous data while fetching new data
  })

  // Debug logging
  console.log('UsersList render:', { usersData, isLoading, error, filters, sorting })

  // Column helper for better column definitions
  const columnHelper = createColumnHelper()

  // Enhanced columns with sorting and filtering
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
                onClick={() => {
                  setUserToDelete(user)
                  setDeleteDialogOpen(true)
                }}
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

  // Enhanced table with sorting and filtering
  const table = useReactTable({
    data: usersData?.data ?? [],
    columns,
    state: {
      sorting,
      globalFilter,
      pagination: { pageIndex: page, pageSize: rowsPerPage },
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: (updater) => {
      const next = typeof updater === 'function' ? updater({ pageIndex: page, pageSize: rowsPerPage }) : updater
      console.log('Pagination change:', { current: { page, rowsPerPage }, next })
      setPage(next.pageIndex)
      setRowsPerPage(next.pageSize)
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableSorting: true,
    enableGlobalFilter: true,
    enableColumnFilters: true,
    enableFilters: true,
    enablePagination: true,
    enableRowSelection: false,
    enableMultiSort: true,
    enableSortingRemoval: true,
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

  // Debug pagination state
  console.log('Pagination debug:', {
    currentPage: page,
    rowsPerPage,
    totalRows: table.getPrePaginationRowModel().rows.length,
    totalPages: table.getPageCount(),
    canPrevious: table.getCanPreviousPage(),
    canNext: table.getCanNextPage(),
    currentPageIndex: table.getState().pagination.pageIndex
  })

  // Sync table pagination state with local state
  useEffect(() => {
    if (table.getState().pagination.pageIndex !== page) {
      table.setPageIndex(page)
    }
    if (table.getState().pagination.pageSize !== rowsPerPage) {
      table.setPageSize(rowsPerPage)
    }
  }, [page, rowsPerPage, table])

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (userId) => api.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setSnackbar({ open: true, message: 'User deleted successfully', severity: 'success' })
      setDeleteDialogOpen(false)
      setUserToDelete(null)
    },
    onError: (error) => {
      setSnackbar({ open: true, message: `Error deleting user: ${error.message}`, severity: 'error' })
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

  // Filter handlers
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPage(0) // Reset to first page when filters change
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      status: 'all',
      role: 'all',
      dateRange: 'all'
    })
    setGlobalFilter('')
    setPage(0)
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
          {filters.search || Object.values(filters).some(v => v !== 'all') 
            ? 'No users found matching your filters.' 
            : 'No users found.'}
        </div>
        {(filters.search || Object.values(filters).some(v => v !== 'all')) && (
          <button 
            onClick={clearFilters}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Clear Filters
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        
        {/* Global Search */}
        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Search all fields..."
            value={globalFilter ?? ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Pagination Test Button */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-blue-800">
            <strong>Pagination Test:</strong> Current page: {page + 1}, Rows per page: {rowsPerPage}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                console.log('Test: Setting page to 0')
                setPage(0)
              }}
              className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Go to Page 1
            </button>
            <button
              onClick={() => {
                console.log('Test: Setting page to 1')
                setPage(1)
              }}
              className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Go to Page 2
            </button>
          </div>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white shadow-lg rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Advanced Filters</h3>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>
        
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <input
                type="text"
                placeholder="Search names, email..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Role Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select
                value={filters.role}
                onChange={(e) => handleFilterChange('role', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
                <option value="moderator">Moderator</option>
              </select>
            </div>

            {/* Date Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <select
                value={filters.dateRange}
                onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>
          </div>
        )}

        {/* Filter Actions */}
        {showFilters && (
          <div className="flex justify-end mt-4 pt-4 border-t border-gray-200">
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}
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

        {/* Enhanced Pagination */}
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
              {/* Rows per page selector */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">Show:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    const newSize = Number(e.target.value)
                    setRowsPerPage(newSize)
                    setPage(0)
                  }}
                  className="px-2 py-1 border border-gray-300 rounded text-sm"
                >
                  {[10, 25, 50, 100].map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>
              
              {/* Pagination navigation */}
              <nav className="flex items-center space-x-2" aria-label="Pagination">
                <button
                  onClick={() => {
                    console.log('Previous button clicked, current page:', page)
                    table.previousPage()
                  }}
                  disabled={!table.getCanPreviousPage()}
                  className="relative inline-flex items-center px-3 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-md"
                >
                  <span className="sr-only">Previous</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
                
                {/* Page numbers */}
                <div className="flex items-center space-x-1">
                  {(() => {
                    const currentPage = table.getState().pagination.pageIndex + 1
                    const totalPages = table.getPageCount()
                    const pages = []
                    
                    // Always show first page
                    if (totalPages > 0) {
                      pages.push(
                        <button
                          key={1}
                          onClick={() => {
                            console.log('Page 1 clicked')
                            table.setPageIndex(0)
                          }}
                          className={`relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                            currentPage === 1
                              ? 'z-10 bg-blue-600 text-white'
                              : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-300'
                          }`}
                        >
                          1
                        </button>
                      )
                    }
                    
                    // Show ellipsis and middle pages
                    if (totalPages > 3) {
                      if (currentPage > 3) {
                        pages.push(
                          <span key="ellipsis1" className="relative inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700">
                            ...
                          </span>
                        )
                      }
                      
                      // Show current page and neighbors
                      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
                        if (i !== 1 && i !== totalPages) {
                          pages.push(
                            <button
                              key={i}
                              onClick={() => {
                                console.log(`Page ${i} clicked`)
                                table.setPageIndex(i - 1)
                              }}
                              className={`relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                                currentPage === i
                                  ? 'z-10 bg-blue-600 text-white'
                                  : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-300'
                              }`}
                            >
                              {i}
                            </button>
                          )
                        }
                      }
                      
                      if (currentPage < totalPages - 2) {
                        pages.push(
                          <span key="ellipsis2" className="relative inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700">
                            ...
                          </span>
                        )
                      }
                    } else {
                      // Show all pages if total is 3 or less
                      for (let i = 2; i <= totalPages; i++) {
                        pages.push(
                          <button
                            key={i}
                            onClick={() => {
                              console.log(`Page ${i} clicked`)
                              table.setPageIndex(i - 1)
                            }}
                            className={`relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                              currentPage === i
                                ? 'z-10 bg-blue-600 text-white'
                                : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-300'
                            }`}
                          >
                            {i}
                          </button>
                        )
                      }
                    }
                    
                    // Always show last page if there are more than 1 page
                    if (totalPages > 1) {
                      pages.push(
                        <button
                          key={totalPages}
                          onClick={() => {
                            console.log(`Last page ${totalPages} clicked`)
                            table.setPageIndex(totalPages - 1)
                          }}
                          className={`relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                            currentPage === totalPages
                              ? 'z-10 bg-blue-600 text-white'
                              : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-300'
                          }`}
                        >
                          {totalPages}
                        </button>
                      )
                    }
                    
                    return pages
                  })()}
                </div>
                
                <button
                  onClick={() => {
                    console.log('Next button clicked, current page:', page)
                    table.nextPage()
                  }}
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

      {/* Delete Confirmation Dialog */}
      {deleteDialogOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Delete User</h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete {userToDelete?.first_name} {userToDelete?.last_name}? This action cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setDeleteDialogOpen(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteMutation.mutate(userToDelete.id)}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Snackbar */}
      {snackbar.open && (
        <div className={`fixed bottom-4 right-4 text-sm px-3 py-2 rounded shadow-lg ${snackbar.severity === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {snackbar.message}
        </div>
      )}
    </div>
  )
}

export default UsersList
