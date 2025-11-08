import api from './api';
import type { ApiResponse, Resume, PaginatedResponse } from '../types';

export const resumeService = {
  async upload(file: File, metadata: {
    department?: string;
    yearOfPassing?: number;
    skills?: string[];
  }): Promise<Resume> {
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('department', metadata.department || '');
    if (metadata.yearOfPassing) {
      formData.append('yearOfPassing', metadata.yearOfPassing.toString());
    }
    if (metadata.skills) {
      formData.append('skills', JSON.stringify(metadata.skills));
    }

    const response = await api.post<ApiResponse<{ resume: Resume; downloadUrl: string }>>(
      '/resumes/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (response.data.success && response.data.data) {
      return response.data.data.resume;
    }
    throw new Error(response.data.error || 'Upload failed');
  },

  async list(page = 1, limit = 10): Promise<PaginatedResponse<Resume>> {
    const response = await api.get<ApiResponse<PaginatedResponse<Resume>>>(
      `/resumes/list?page=${page}&limit=${limit}`
    );
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to fetch resumes');
  },

  async getById(id: string): Promise<Resume> {
    const response = await api.get<ApiResponse<{ resume: Resume }>>(`/resumes/${id}`);
    if (response.data.success && response.data.data) {
      return response.data.data.resume;
    }
    throw new Error(response.data.error || 'Failed to fetch resume');
  },

  async download(id: string): Promise<string> {
    const response = await api.get<ApiResponse<{ downloadUrl: string }>>(`/resumes/${id}/download`);
    if (response.data.success && response.data.data) {
      return response.data.data.downloadUrl;
    }
    throw new Error(response.data.error || 'Failed to get download URL');
  },

  async delete(id: string): Promise<void> {
    const response = await api.delete<ApiResponse>(`/resumes/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to delete resume');
    }
  },
};

