import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../../services/api';
import type { ApiResponse } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function AnalyticsCharts() {
  const { data: stats } = useQuery({
    queryKey: ['analytics-statistics'],
    queryFn: async () => {
      const response = await api.get<ApiResponse>('/analytics/statistics');
      return response.data.data;
    },
  });

  const { data: departmentStats } = useQuery({
    queryKey: ['analytics-departments'],
    queryFn: async () => {
      const response = await api.get<ApiResponse>('/analytics/departments');
      return response.data.data;
    },
  });

  const { data: yearStats } = useQuery({
    queryKey: ['analytics-years'],
    queryFn: async () => {
      const response = await api.get<ApiResponse>('/analytics/years');
      return response.data.data;
    },
  });

  if (!stats) {
    return <div>Loading analytics...</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Resumes by Department</CardTitle>
        </CardHeader>
        <CardContent>
          {departmentStats && departmentStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={departmentStats}
                  dataKey="count"
                  nameKey="department"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {departmentStats.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500">No department data available</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Resumes by Year</CardTitle>
        </CardHeader>
        <CardContent>
          {yearStats && yearStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={yearStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500">No year data available</p>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Storage Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Storage</p>
              <p className="text-2xl font-bold">
                {stats.storage?.totalGB ? stats.storage.totalGB.toFixed(2) : '0.00'} GB
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Resumes</p>
              <p className="text-2xl font-bold">{stats.totalResumes || 0}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Estimated Monthly Cost</p>
              <p className="text-2xl font-bold">
                ${stats.storage?.estimatedMonthlyCost ? stats.storage.estimatedMonthlyCost.toFixed(2) : '0.00'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

