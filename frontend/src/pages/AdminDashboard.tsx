import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import AnalyticsCharts from '../components/admin/AnalyticsCharts'
import ResumeSearch from '../components/admin/ResumeSearch'
import ActivityLogs from '../components/admin/ActivityLogs'
import ExportButtons from '../components/admin/ExportButtons'
import api from '../services/api'
import type { ApiResponse, PaginatedResponse, Resume } from '../types'
import { Link } from 'react-router-dom'

export default function AdminDashboard() {
	const { user, logout } = useAuth()

	const { data: statistics } = useQuery({
		queryKey: ['admin-statistics'],
		queryFn: async () => {
			const response = await api.get<ApiResponse>('/resumes/admin/statistics')
			return response.data.data
		},
	})

	const { data: allResumes } = useQuery({
		queryKey: ['admin-resumes'],
		queryFn: async () => {
			const response = await api.get<ApiResponse<PaginatedResponse<Resume>>>(
				'/resumes/admin/all?page=1&limit=20'
			)
			return response.data.data
		},
	})

	if (user?.role !== 'admin') {
		return (
			<div className='min-h-screen flex items-center justify-center'>
				<Card>
					<CardContent className='pt-6'>
						<p className='text-red-600'>
							Access Denied. Admin privileges required.
						</p>
					</CardContent>
				</Card>
			</div>
		)
	}

	return (
		<div className='min-h-screen bg-gray-50 dark:bg-gray-900'>
			<header className='bg-white dark:bg-gray-800 shadow-sm'>
				<div className='container mx-auto px-4 py-4 flex justify-between items-center'>
					<Link to='/' className='text-2xl font-bold text-gray-900 dark:text-white'>
						Admin Dashboard
					</Link>
					<div className='flex gap-2'>
						<ExportButtons />
						<Button onClick={logout} variant='outline'>
							Logout
						</Button>
					</div>
				</div>
			</header>

			<main className='container mx-auto px-4 py-8 space-y-8'>
				<AnalyticsCharts />

				<ResumeSearch />

				<ActivityLogs />

				<Card>
					<CardHeader>
						<CardTitle>All Resumes</CardTitle>
					</CardHeader>
					<CardContent>
						{allResumes?.data.length === 0 ? (
							<p className='text-gray-600 dark:text-gray-400'>
								No resumes found.
							</p>
						) : (
							<div className='space-y-4'>
								{allResumes?.data.map((resume: Resume) => (
									<div
										key={resume._id}
										className='flex justify-between items-center p-4 border rounded-lg'
									>
										<div>
											<h3 className='font-semibold'>{resume.originalName}</h3>
											<p className='text-sm text-gray-600 dark:text-gray-400'>
												Uploaded:{' '}
												{new Date(resume.uploadDate).toLocaleDateString()}
											</p>
										</div>
										<div className='flex gap-2'>
											<Button
												variant='outline'
												size='sm'
												onClick={async () => {
													try {
														const response = await api.get(
															`/resumes/${resume._id}/download`
														)
														window.open(
															response.data.data.downloadUrl,
															'_blank'
														)
													} catch (error: any) {
														alert(error.message || 'Download failed')
													}
												}}
											>
												Download
											</Button>
										</div>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>
			</main>
		</div>
	)
}
