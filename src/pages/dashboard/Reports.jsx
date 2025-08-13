import React, { useState, useEffect } from 'react';
import {
  Card,
  Typography,
  Input,
  Select,
  Option,
  Alert,
  Button
} from '@material-tailwind/react';
import { XMarkIcon } from '@heroicons/react/24/solid';
import axios from 'axios';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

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

const Reports = () => {
  const [range, setRange] = useState('all');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [projectId, setProjectId] = useState('');
  const [projects, setProjects] = useState([]);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0);

  const fetchProjects = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/projects');
      setProjects(res.data);
    } catch (err) {
      console.error('Failed to fetch projects');
    }
  };

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError(null);
      let url = `http://localhost:5000/api/transactions/report?range=${range}`;
      if (range === 'custom') {
        url += `&start=${start}&end=${end}`;
      }
      const res = await axios.get(url);
      setData(res.data.transactions);
      setTotalAmount(res.data.totalAmount);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredData.map(tx => ({
      User: tx.userId?.name,
      Phone: tx.userId?.phone,
      Project: tx.projectId?.title,
      Amount: tx.amount,
      Status: tx.status,
      Date: new Date(tx.date).toLocaleDateString()
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
    XLSX.writeFile(workbook, 'transactions_report.xlsx');
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Transaction Report', 14, 16);
    const tableData = filteredData.map(tx => [
      tx.userId?.name,
      tx.userId?.phone,
      tx.projectId?.title,
      `$${tx.amount.toLocaleString()}`,
      tx.status,
      new Date(tx.date).toLocaleDateString()
    ]);
    autoTable(doc, {
      head: [['User', 'Phone', 'Project', 'Amount', 'Status', 'Date']],
      body: tableData,
      startY: 20
    });
    doc.save('transactions_report.pdf');
  };

  useEffect(() => {
    fetchProjects();
    fetchReport();
  }, [range]);

  // ✅ Filter project client-side
  const filteredData = projectId
    ? data.filter(tx => tx.projectId?._id === projectId)
    : data;

  return (
    <div className="container mx-auto px-4 py-8">
      <Typography variant="h4" color="blue-gray" className="mb-6">
        Transaction Report
      </Typography>

      {error && (
        <Alert
          color="red"
          className="mb-4"
          icon={<XMarkIcon className="h-6 w-6" />}
        >
          {error}
        </Alert>
      )}

      <div className="flex flex-wrap gap-4 items-end mb-6">
        <Select label="Filter By" value={range} onChange={(value) => setRange(value)}>
          <Option value="week">This Week</Option>
          <Option value="month">This Month</Option>
          <Option value="year">This Year</Option>
          <Option value="all">All Time</Option>
          <Option value="custom">Custom Range</Option>
        </Select>

        {range === 'custom' && (
          <>
            <Input label="Start Date" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            <Input label="End Date" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            <Button onClick={fetchReport}>Apply</Button>
          </>
        )}

        <Select label="Filter by Project" value={projectId} onChange={(value) => setProjectId(value)}>
          <Option value="">All Projects</Option>
          {projects.map(p => (
            <Option key={p._id} value={p._id}>{p.title}</Option>
          ))}
        </Select>

        <Button onClick={exportToExcel} color="green">Download Excel</Button>
        <Button onClick={exportToPDF} color="red">Download PDF</Button>
      </div>

      <Card className="p-4">
        <Typography variant="h6" className="mb-4">
          Total Amount: ${totalAmount.toLocaleString()}
        </Typography>

        <div className="overflow-x-auto">
          {loading ? (
            <TableSkeleton />
          ) : (
            <table className="w-full min-w-max table-auto">
              <thead>
                <tr>
                  <th className="py-3 px-5 border-b">User</th>
                  <th className="py-3 px-5 border-b">Phone</th>
                  <th className="py-3 px-5 border-b">Project</th>
                  <th className="py-3 px-5 border-b">Amount</th>
                  <th className="py-3 px-5 border-b">Status</th>
                  <th className="py-3 px-5 border-b">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map(tx => (
                  <tr key={tx._id}>
                    <td className="py-3 px-5 border-b">{tx.userId?.name || '-'}</td>
                    <td className="py-3 px-5 border-b">{tx.userId?.phone || '-'}</td>
                    <td className="py-3 px-5 border-b">{tx.projectId?.title || '—'}</td>
                    <td className="py-3 px-5 border-b">${tx.amount.toLocaleString()}</td>
                    <td className="py-3 px-5 border-b capitalize">{tx.status}</td>
                    <td className="py-3 px-5 border-b">{new Date(tx.date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Reports;
