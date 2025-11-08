import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import api from '../../services/api';
import type { ApiResponse, PaginatedResponse } from '../../types';

interface ActivityLog {
  id: string;
  userId: {
    fullName: string;
    email: string;
  };
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  createdAt: string;
}

export default function ActivityLogs() {
  const { data, isLoading } = useQuery({
    queryKey: ['activity-logs'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<PaginatedResponse<ActivityLog>>>(
        '/activity-logs?limit=50'
      );
      return response.data.data;
    },
  });

  if (isLoading) {
    return <div>Loading activity logs...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Logs</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {data?.data.length === 0 ? (
            <p className="text-gray-500">No activity logs found.</p>
          ) : (
            data?.data.map((log: ActivityLog) => (
              <div key={log.id} className="p-3 border rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{log.action}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      User: {log.userId?.fullName || 'Unknown'} ({log.userId?.email || 'N/A'})
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Resource: {log.resourceType} {log.resourceId ? `(${log.resourceId})` : ''}
                    </p>
                    {log.details && (
                      <p className="text-xs text-gray-500 mt-1">
                        {JSON.stringify(log.details)}
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

