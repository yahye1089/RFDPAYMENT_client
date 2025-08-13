import React, { useState, useEffect } from 'react';
import {
  Card,
  Typography,
  Input,
  Select,
  Option,
  Chip,
  Tooltip,
  IconButton,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Button
} from '@material-tailwind/react';
import { 
  ArrowDownIcon,
  EyeIcon,
  XMarkIcon
} from '@heroicons/react/24/solid';
import axios from 'axios';
import moment from 'moment';

// Skeleton Loader Component
const TableSkeleton = () => {
  const rows = 5;
  const columns = 6;
  
  return (
    <div className="animate-pulse">
      <table className="w-full min-w-max table-auto">
        <thead>
          <tr>
            {[...Array(columns)].map((_, i) => (
              <th key={i} className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                <div className="h-4 bg-gray-300 rounded w-3/4 mx-auto"></div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rows)].map((_, i) => (
            <tr key={i}>
              {[...Array(columns)].map((_, j) => (
                <td key={j} className="py-3 px-5 border-b border-blue-gray-100">
                  <div className="h-4 bg-gray-200 rounded w-5/6 mx-auto"></div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const AdminTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showError, setShowError] = useState(false);
  const [projects, setProjects] = useState([]);
  const [filters, setFilters] = useState({
    projectId: '',
    startDate: '',
    endDate: '',
    search: ''
  });
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [openModal, setOpenModal] = useState(false);

  // Fetch transactions
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);
      setShowError(false);
      
      // Convert dates to ISO format for API
      const params = {
        ...filters,
        startDate: filters.startDate ? moment(filters.startDate).startOf('day').toISOString() : undefined,
        endDate: filters.endDate ? moment(filters.endDate).endOf('day').toISOString() : undefined
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === undefined) {
          delete params[key];
        }
      });
      
      const response = await axios.get('http://localhost:5000/api/transactions', { params });
      setTransactions(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch transactions');
      setShowError(true);
    } finally {
      setLoading(false);
    }
  };

  // Fetch projects for filter dropdown
  const fetchProjects = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/projects');
      setProjects(response.data);
    } catch (err) {
      console.error('Failed to fetch projects', err);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchProjects();
  }, [filters]);

  // Handle filter changes
  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      projectId: '',
      startDate: '',
      endDate: '',
      search: ''
    });
  };

  // Filter transactions by search term
  const filteredTransactions = transactions.filter(txn => {
    if (!filters.search) return true;
    
    const searchTerm = filters.search.toLowerCase();
    return (
      (txn.userId?.name?.toLowerCase().includes(searchTerm)) ||
      (txn.userId?.email?.toLowerCase().includes(searchTerm)) ||
      (txn.userId?.phone?.toLowerCase().includes(searchTerm)) ||
      (txn.projectId?.title?.toLowerCase().includes(searchTerm)) ||
      (txn.amount.toString().includes(searchTerm)) ||
      (txn.status.toLowerCase().includes(searchTerm))
    );
  });

  // Format date
  const formatDate = (date) => {
    return moment(date).format('MMM D, YYYY h:mm A');
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Open transaction details modal
  const openTransactionDetails = (transaction) => {
    setSelectedTransaction(transaction);
    setOpenModal(true);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Error Alert */}
      {showError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          <span className="block sm:inline">{error}</span>
          <span className="absolute top-0 bottom-0 right-0 px-4 py-3" onClick={() => setShowError(false)}>
            <XMarkIcon className="h-5 w-5 text-red-500 cursor-pointer" />
          </span>
        </div>
      )}

      <Card className="p-6 mb-6">
        <div className="flex justify-between items-center mb-6">
          <Typography variant="h4" color="blue-gray">
            Transaction Management
          </Typography>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
          {/* Project Filter */}
          <div>
            <Select
              label="Filter by Project"
              value={filters.projectId || ''}
              onChange={(value) => handleFilterChange('projectId', value)}
            >
              <Option value="">All Projects</Option>
              {projects.map(project => (
                <Option key={project._id} value={project._id}>
                  {project.title}
                </Option>
              ))}
            </Select>
          </div>

          {/* Date Range Filters */}
          <Input
            type="date"
            label="Start Date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
          />

          <Input
            type="date"
            label="End Date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            min={filters.startDate}
          />

          {/* Clear Filters Button */}
          <button
            onClick={clearFilters}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded inline-flex items-center"
          >
            <XMarkIcon className="h-5 w-5 mr-1" />
            Clear Filters
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <Input
            label="Search transactions..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>

        {/* Transactions table */}
        <div className="overflow-x-auto">
          {loading ? (
            <TableSkeleton />
          ) : (
            <table className="w-full min-w-max table-auto">
              <thead>
                <tr>
                  <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    User
                  </th>
                  <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    Project
                  </th>
                  <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    Amount
                  </th>
                  <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    Date
                  </th>
                  <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    Status
                  </th>
                  <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    Merchant
                  </th>
                  <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((txn) => (
                    <tr key={txn._id}>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        {txn.userId ? (
                          <div>
                            <Typography variant="small" className="font-bold">
                              {txn.userId.name}
                            </Typography>
                            <Typography variant="small" color="gray">
                              {txn.userId.email}
                            </Typography>
                            <Typography variant="small" color="gray">
                              {txn.userId.phone}
                            </Typography>
                          </div>
                        ) : (
                          <Typography variant="small" color="gray">
                            User not found
                          </Typography>
                        )}
                      </td>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        {txn.projectId ? (
                          <Typography variant="small">
                            {txn.projectId.title}
                          </Typography>
                        ) : (
                          <Typography variant="small" color="gray">
                            General Payment
                          </Typography>
                        )}
                      </td>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        <Typography variant="small" className="font-bold">
                          {formatCurrency(txn.amount)}
                        </Typography>
                      </td>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        <Typography variant="small">
                          {formatDate(txn.date)}
                        </Typography>
                      </td>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        <Chip
                          color={
                            txn.status === 'completed' ? 'green' : 
                            txn.status === 'failed' ? 'red' : 'amber'
                          }
                          value={txn.status.charAt(0).toUpperCase() + txn.status.slice(1)}
                          className="w-fit"
                        />
                      </td>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        <Typography variant="small">
                          {txn.merchant}
                        </Typography>
                      </td>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        <div className="flex gap-2">
                          <Tooltip content="View Details">
                            <IconButton 
                              variant="text" 
                              color="blue-gray"
                              onClick={() => openTransactionDetails(txn)}
                            >
                              <EyeIcon className="h-4 w-4" />
                            </IconButton>
                          </Tooltip>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-gray-500">
                      No transactions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Transaction Details Modal */}
      <Dialog open={openModal} handler={() => setOpenModal(false)} size="lg">
        <DialogHeader>Transaction Details</DialogHeader>
        <DialogBody divider>
          {selectedTransaction && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Typography variant="h6" color="blue-gray" className="mb-4">
                  User Information
                </Typography>
                <div className="space-y-2">
                  <div>
                    <Typography variant="small" color="blue-gray" className="font-bold">
                      Name:
                    </Typography>
                    <Typography variant="paragraph">
                      {selectedTransaction.userId?.name || 'N/A'}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="small" color="blue-gray" className="font-bold">
                      Email:
                    </Typography>
                    <Typography variant="paragraph">
                      {selectedTransaction.userId?.email || 'N/A'}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="small" color="blue-gray" className="font-bold">
                      Phone:
                    </Typography>
                    <Typography variant="paragraph">
                      {selectedTransaction.userId?.phone || 'N/A'}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="small" color="blue-gray" className="font-bold">
                      RFID Tag:
                    </Typography>
                    <Typography variant="paragraph">
                      {selectedTransaction.userId?.rfidTag || 'N/A'}
                    </Typography>
                  </div>
                </div>
              </div>

              <div>
                <Typography variant="h6" color="blue-gray" className="mb-4">
                  Transaction Information
                </Typography>
                <div className="space-y-2">
                  <div>
                    <Typography variant="small" color="blue-gray" className="font-bold">
                      Transaction ID:
                    </Typography>
                    <Typography variant="paragraph">
                      {selectedTransaction._id}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="small" color="blue-gray" className="font-bold">
                      Project:
                    </Typography>
                    <Typography variant="paragraph">
                      {selectedTransaction.projectId?.title || 'General Payment'}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="small" color="blue-gray" className="font-bold">
                      Amount:
                    </Typography>
                    <Typography variant="paragraph">
                      {formatCurrency(selectedTransaction.amount)}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="small" color="blue-gray" className="font-bold">
                      Date:
                    </Typography>
                    <Typography variant="paragraph">
                      {formatDate(selectedTransaction.date)}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="small" color="blue-gray" className="font-bold">
                      Status:
                    </Typography>
                    <Typography variant="paragraph">
                      <Chip
                        color={
                          selectedTransaction.status === 'completed' ? 'green' : 
                          selectedTransaction.status === 'failed' ? 'red' : 'amber'
                        }
                        value={selectedTransaction.status.charAt(0).toUpperCase() + selectedTransaction.status.slice(1)}
                        className="w-fit"
                      />
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="small" color="blue-gray" className="font-bold">
                      Merchant:
                    </Typography>
                    <Typography variant="paragraph">
                      {selectedTransaction.merchant}
                    </Typography>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="gradient" color="blue" onClick={() => setOpenModal(false)}>
            Close
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
};

export default AdminTransactions;