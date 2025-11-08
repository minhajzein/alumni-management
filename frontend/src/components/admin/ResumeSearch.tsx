import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import api from '../../services/api';
import type { ApiResponse, PaginatedResponse, Resume } from '../../types';

export default function ResumeSearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [department, setDepartment] = useState('');
  const [yearOfPassing, setYearOfPassing] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['resume-search', searchTerm, department, yearOfPassing],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('q', searchTerm);
      if (department) params.append('department', department);
      if (yearOfPassing) params.append('yearOfPassing', yearOfPassing);
      params.append('page', '1');
      params.append('limit', '20');

      const response = await api.get<ApiResponse<PaginatedResponse<Resume>>>(
        `/analytics/search?${params.toString()}`
      );
      return response.data.data;
    },
    enabled: false,
  });

  const handleSearch = () => {
    refetch();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Search Resumes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Search by keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Input
              placeholder="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-40"
            />
            <Input
              placeholder="Year"
              type="number"
              value={yearOfPassing}
              onChange={(e) => setYearOfPassing(e.target.value)}
              className="w-32"
            />
            <Button onClick={handleSearch}>Search</Button>
          </div>

          {isLoading && <p>Searching...</p>}

          {data && (
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Found {data.pagination.total} results
              </p>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {data.data.map((resume: Resume) => (
                  <div
                    key={resume.id}
                    className="p-3 border rounded-lg flex justify-between items-center"
                  >
                    <div>
                      <h4 className="font-semibold">{resume.originalName}</h4>
                      {resume.metadata.department && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Department: {resume.metadata.department}
                        </p>
                      )}
                      {resume.metadata.yearOfPassing && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Year: {resume.metadata.yearOfPassing}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

