import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { resumeService } from '../../services/resume'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import type { Resume } from '../../types'

export default function ResumeList() {
	const queryClient = useQueryClient()

	const { data, isLoading, error } = useQuery({
		queryKey: ['resumes'],
		queryFn: () => resumeService.list(1, 10),
	})

	const deleteMutation = useMutation({
		mutationFn: resumeService.delete,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['resumes'] })
		},
	})

	const handleDownload = async (id: string) => {
		try {
			const url = await resumeService.download(id)
			window.open(url, '_blank')
		} catch (error: any) {
			alert(error.message || 'Download failed')
		}
	}

	const handleDelete = async (id: string) => {
		if (confirm('Are you sure you want to delete this resume?')) {
			try {
				await deleteMutation.mutateAsync(id)
			} catch (error: any) {
				alert(error.message || 'Delete failed')
			}
		}
	}

	if (isLoading) {
		return <div className='text-center py-8'>Loading resumes...</div>
	}

	if (error) {
		return (
			<div className='text-center py-8 text-red-600'>Error loading resumes</div>
		)
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>My Resumes</CardTitle>
			</CardHeader>
			<CardContent>
				{data?.data.length === 0 ? (
					<p className='text-gray-600 dark:text-gray-400'>
						No resumes uploaded yet.
					</p>
				) : (
					<div className='space-y-4'>
						{data?.data.map((resume: Resume) => (
							<div
								key={resume._id}
								className='flex justify-between items-center p-4 border rounded-lg'
							>
								<div>
									<h3 className='font-semibold'>{resume.originalName}</h3>
									<p className='text-sm text-gray-600 dark:text-gray-400'>
										Uploaded: {new Date(resume.uploadDate).toLocaleDateString()}
									</p>
									{resume.metadata.department && (
										<p className='text-sm text-gray-500'>
											Department: {resume.metadata.department}
										</p>
									)}
								</div>
								<div className='flex gap-2'>
									<Button
										variant='outline'
										size='sm'
										onClick={() => handleDownload(resume._id)}
									>
										Download
									</Button>
									<Button
										variant='destructive'
										size='sm'
										onClick={() => handleDelete(resume._id)}
										disabled={deleteMutation.isPending}
									>
										Delete
									</Button>
								</div>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	)
}
