import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { resumeService } from '../../services/resume';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const uploadSchema = z.object({
  department: z.string().optional(),
  yearOfPassing: z.number().min(1900).max(new Date().getFullYear() + 10).optional(),
  skills: z.string().optional(),
});

type UploadFormData = z.infer<typeof uploadSchema>;

export default function ResumeUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: { file: File; metadata: UploadFormData }) => {
      return resumeService.upload(data.file, data.metadata);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      setFile(null);
      reset();
      setUploadProgress(0);
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      if (selectedFile.type !== 'application/pdf') {
        alert('Only PDF files are allowed');
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      setFile(selectedFile);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
  });

  const onSubmit = async (data: UploadFormData) => {
    if (!file) {
      alert('Please select a file');
      return;
    }

    try {
      await uploadMutation.mutateAsync({
        file,
        metadata: {
          department: data.department,
          yearOfPassing: data.yearOfPassing,
          skills: data.skills ? data.skills.split(',').map((s) => s.trim()) : undefined,
        },
      });
      alert('Resume uploaded successfully!');
    } catch (error: any) {
      alert(error.message || 'Upload failed');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Resume</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer ${
              isDragActive
                ? 'border-primary bg-primary/10'
                : 'border-gray-300 dark:border-gray-700'
            }`}
          >
            <input {...getInputProps()} />
            {file ? (
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{file.name}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 dark:text-gray-400">
                  {isDragActive ? 'Drop the file here' : 'Drag & drop a PDF file here, or click to select'}
                </p>
                <p className="text-sm text-gray-500 mt-2">PDF only, max 5MB</p>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="department" className="block text-sm font-medium mb-1">
              Department (Optional)
            </label>
            <Input id="department" {...register('department')} />
          </div>

          <div>
            <label htmlFor="yearOfPassing" className="block text-sm font-medium mb-1">
              Year of Passing (Optional)
            </label>
            <Input
              id="yearOfPassing"
              type="number"
              {...register('yearOfPassing', { valueAsNumber: true })}
            />
            {errors.yearOfPassing && (
              <p className="mt-1 text-sm text-red-600">{errors.yearOfPassing.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="skills" className="block text-sm font-medium mb-1">
              Skills (Comma-separated, Optional)
            </label>
            <Input id="skills" {...register('skills')} placeholder="e.g., JavaScript, React, Node.js" />
          </div>

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-primary h-2.5 rounded-full transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}

          <Button type="submit" className="w-full" disabled={!file || uploadMutation.isPending}>
            {uploadMutation.isPending ? 'Uploading...' : 'Upload Resume'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

