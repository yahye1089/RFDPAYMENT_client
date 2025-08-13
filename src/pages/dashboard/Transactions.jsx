import { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Avatar,
  Select,
  Option,
} from "@material-tailwind/react";
import axios from "axios";

export function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const storedUser = JSON.parse(sessionStorage.getItem("user"));
        if (!storedUser || !storedUser._id) {
          console.error("User not found in session");
          return;
        }

        const userId = storedUser._id;
        const response = await axios.get(
          `http://localhost:5000/api/transactions/get-by-user-id/${userId}`
        );

        const txs = response.data;
        setTransactions(txs);
        setFiltered(txs);

        // Extract unique project IDs and titles
        const uniqueProjects = [
          ...new Map(
            txs
              .filter(tx => tx.projectId)
              .map(tx => [tx.projectId._id, tx.projectId.title])
          ).entries()
        ].map(([id, title]) => ({ id, title }));

        setProjectOptions(uniqueProjects);
      } catch (error) {
        console.error("Failed to fetch transactions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  useEffect(() => {
    if (!selectedProject) {
      setFiltered(transactions);
    } else {
      setFiltered(
        transactions.filter(tx => tx.projectId?._id === selectedProject)
      );
    }
  }, [selectedProject, transactions]);

  return (
    <div className="mt-12 mb-8 flex flex-col gap-6">
      <Card>
        <CardHeader variant="gradient" color="gray" className="p-6">
          <div className="flex items-center justify-between">
            <Typography variant="h6" color="white">
              Transaction History
            </Typography>
            {projectOptions.length > 0 && (
              <Select
                label="Filter by Project"
                value={selectedProject}
                onChange={(val) => setSelectedProject(val)}
                className="bg-white rounded-md"
              >
                <Option value="">All Projects</Option>
                {projectOptions.map((p) => (
                  <Option key={p.id} value={p.id}>{p.title}</Option>
                ))}
              </Select>
            )}
          </div>
        </CardHeader>

        <CardBody className="overflow-x-auto px-0 pt-0 pb-2">
          {loading ? (
            <Typography className="text-center py-4">Loading...</Typography>
          ) : filtered.length === 0 ? (
            <Typography className="text-center py-4">
              No transactions found.
            </Typography>
          ) : (
            <table className="w-full min-w-[640px] table-auto">
              <thead>
                <tr>
                  {["Project", "Merchant", "Amount", "Date"].map((header) => (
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
                {filtered.map(({ _id, merchant, amount, date, projectId }, index) => (
                  <tr key={_id}>
                    <td
                      className={`py-3 px-5 ${
                        index === filtered.length - 1 ? "" : "border-b border-blue-gray-50"
                      }`}
                    >
                      <Typography className="text-sm font-medium text-blue-gray-600">
                        {projectId?.title || "—"}
                      </Typography>
                    </td>
                    <td
                      className={`py-3 px-5 ${
                        index === filtered.length - 1 ? "" : "border-b border-blue-gray-50"
                      }`}
                    >
                      <Typography className="text-sm font-semibold text-blue-gray-600">
                        {merchant}
                      </Typography>
                    </td>
                    <td
                      className={`py-3 px-5 ${
                        index === filtered.length - 1 ? "" : "border-b border-blue-gray-50"
                      }`}
                    >
                      <Typography className="text-sm font-semibold text-blue-gray-600">
                        ${amount.toFixed(2)}
                      </Typography>
                    </td>
                    <td
                      className={`py-3 px-5 ${
                        index === filtered.length - 1 ? "" : "border-b border-blue-gray-50"
                      }`}
                    >
                      <Typography className="text-sm text-blue-gray-500">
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
  );
}

export default Transactions;
