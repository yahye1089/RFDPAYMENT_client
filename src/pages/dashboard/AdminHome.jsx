import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, Typography } from '@material-tailwind/react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { Bar, Pie, Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title
);

const AdminHome = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardStats = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/dashboard/admin-stats');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch admin dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const monthlyLabels = stats?.monthlyDonations.map(d => `${d._id.month}/${d._id.year}`);
  const monthlyValues = stats?.monthlyDonations.map(d => d.total);

  const donationProjectLabels = stats?.donationsByProject.map(p => p.project);
  const donationProjectValues = stats?.donationsByProject.map(p => p.total);

  const projectStatusData = {
    labels: ['Active', 'Inactive'],
    datasets: [{
      data: stats?.projectStatusCounts.map(p => p.count),
      backgroundColor: ['#4caf50', '#f44336']
    }]
  };

  const transactionStatusData = {
    labels: stats?.transactionStatusCounts.map(t => t._id),
    datasets: [{
      data: stats?.transactionStatusCounts.map(t => t.count),
      backgroundColor: ['#2196f3', '#f44336', '#ffc107']
    }]
  };

  return (
    <div className="p-6 space-y-8">
      <Typography variant="h4" color="blue-gray" className="mb-4">
        Admin Dashboard
      </Typography>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="p-6 shadow-xl rounded-xl border-l-8 border-blue-500">
          <Typography variant="small" color="blue-gray" className="font-medium">
            Total Projects
          </Typography>
          <Typography variant="h3">
            {loading ? <Skeleton width={100} /> : stats.totalProjects}
          </Typography>
        </Card>
        <Card className="p-6 shadow-xl rounded-xl border-l-8 border-green-500">
          <Typography variant="small" color="blue-gray" className="font-medium">
            Total Users
          </Typography>
          <Typography variant="h3">
            {loading ? <Skeleton width={100} /> : stats.totalUsers}
          </Typography>
        </Card>
        <Card className="p-6 shadow-xl rounded-xl border-l-8 border-purple-500">
          <Typography variant="small" color="blue-gray" className="font-medium">
            Total Donations
          </Typography>
          <Typography variant="h3">
            {loading ? <Skeleton width={140} /> : `$${stats.totalDonationAmount.toLocaleString()}`}
          </Typography>
        </Card>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-4 shadow-lg rounded-xl">
          <Typography variant="h6" className="mb-4">Monthly Donations (Line)</Typography>
          {loading ? <Skeleton height={200} /> : (
            <Line data={{
              labels: monthlyLabels,
              datasets: [{
                label: 'Donations',
                data: monthlyValues,
                fill: true,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59,130,246,0.1)'
              }]
            }} />
          )}
        </Card>

        <Card className="p-4 shadow-lg rounded-xl">
          <Typography variant="h6" className="mb-4">Donations by Project (Bar)</Typography>
          {loading ? <Skeleton height={200} /> : (
            <Bar data={{
              labels: donationProjectLabels,
              datasets: [{
                label: 'Amount',
                data: donationProjectValues,
                backgroundColor: '#10b981'
              }]
            }} />
          )}
        </Card>

        <Card className="p-4 shadow-lg rounded-xl">
          <Typography variant="h6" className="mb-4">Project Status (Doughnut)</Typography>
          {loading ? <Skeleton height={200} /> : <Doughnut data={projectStatusData} />}
        </Card>

        <Card className="p-4 shadow-lg rounded-xl">
          <Typography variant="h6" className="mb-4">Transaction Status (Pie)</Typography>
          {loading ? <Skeleton height={200} /> : <Pie data={transactionStatusData} />}
        </Card>
      </div>
    </div>
  );
};

export default AdminHome;
