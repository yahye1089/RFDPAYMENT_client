import React, { useState, useEffect } from "react";
import {
  Typography,
  Card,
  CardHeader,
  CardBody,
  Button,
} from "@material-tailwind/react";
import axios from "axios";

export function Home() {
  const [stats, setStats] = useState({
    totalAmount: 0,
    weeklyAmount: 0,
    monthlyAmount: 0,
    lastTenTransactions: [],
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const storedUser = JSON.parse(sessionStorage.getItem("user"));
        if (!storedUser || !storedUser._id) {
          console.error("User not found in session");
          return;
        }

        const userId = storedUser._id;
        const token = sessionStorage.getItem("token");

        const response = await axios.get(
          `http://localhost:5000/api/transactions/stats/${userId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setStats(response.data);
      } catch (error) {
        console.error("Failed to fetch transaction stats:", error);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="mt-12">
      {/* Transaction Statistics Cards */}
      <div className="mb-12 grid gap-y-10 gap-x-6 md:grid-cols-2 xl:grid-cols-3">
        <Card className="p-4 shadow-md border">
          <Typography variant="h6">Total Transactions</Typography>
          <Typography variant="h3" color="blue-gray" className="mt-2">
            ${stats.totalAmount.toFixed(2)}
          </Typography>
        </Card>

        <Card className="p-4 shadow-md border">
          <Typography variant="h6">This Week</Typography>
          <Typography variant="h3" color="blue-gray" className="mt-2">
            ${stats.weeklyAmount.toFixed(2)}
          </Typography>
        </Card>

        <Card className="p-4 shadow-md border">
          <Typography variant="h6">This Month</Typography>
          <Typography variant="h3" color="blue-gray" className="mt-2">
            ${stats.monthlyAmount.toFixed(2)}
          </Typography>
        </Card>
      </div>

      {/* Last 10 Transactions Table */}
      <div className="mb-12">
        <Card className="border shadow-md">
          <CardHeader floated={false} shadow={false} className="m-0 p-6">
            <Typography variant="h6" color="blue-gray">
              Last 10 Transactions
            </Typography>
          </CardHeader>
          <CardBody className="overflow-x-auto px-0 pt-0 pb-2">
            {stats.lastTenTransactions.length === 0 ? (
              <Typography className="text-center py-4">No transactions found.</Typography>
            ) : (
              <table className="w-full min-w-[640px] table-auto">
                <thead>
                  <tr>
                    {["Merchant", "Amount", "Date"].map((header) => (
                      <th
                        key={header}
                        className="border-b border-blue-gray-50 py-3 px-5 text-left"
                      >
                        <Typography
                          variant="small"
                          className="text-[11px] font-bold uppercase text-blue-gray-400"
                        >
                          {header}
                        </Typography>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.lastTenTransactions.map(({ _id, merchant, amount, date }, index) => (
                    <tr key={_id}>
                      <td
                        className={`py-3 px-5 ${
                          index === stats.lastTenTransactions.length - 1
                            ? ""
                            : "border-b border-blue-gray-50"
                        }`}
                      >
                        <Typography className="text-sm font-semibold text-blue-gray-600">
                          {merchant}
                        </Typography>
                      </td>
                      <td
                        className={`py-3 px-5 ${
                          index === stats.lastTenTransactions.length - 1
                            ? ""
                            : "border-b border-blue-gray-50"
                        }`}
                      >
                        <Typography className="text-sm font-semibold text-blue-gray-600">
                          ${amount.toFixed(2)}
                        </Typography>
                      </td>
                      <td
                        className={`py-3 px-5 ${
                          index === stats.lastTenTransactions.length - 1
                            ? ""
                            : "border-b border-blue-gray-50"
                        }`}
                      >
                        <Typography className="text-sm font-normal text-blue-gray-500">
                          {new Date(date).toLocaleDateString()}
                        </Typography>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
export default Home;
