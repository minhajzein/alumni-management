import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import ResumeUpload from '../components/resume/ResumeUpload'
import ResumeList from '../components/resume/ResumeList'
import { Link } from 'react-router-dom'

export default function DashboardPage() {
	const { user, logout } = useAuth()

	const handleLogout = async () => {
		await logout()
	}

	return (
		<div className='min-h-screen bg-gray-50 dark:bg-gray-900'>
			<header className='bg-white dark:bg-gray-800 shadow-sm'>
				<div className='container mx-auto px-4 py-4 flex justify-between items-center'>
					<Link
						to='/'
						className='text-2xl font-bold text-gray-900 dark:text-white'
					>
						Dashboard
					</Link>
					<Button onClick={handleLogout} variant='outline'>
						Logout
					</Button>
				</div>
			</header>

			<main className='container mx-auto px-4 py-8 space-y-8'>
				<Card>
					<CardHeader>
						<CardTitle>Welcome, {user?.fullName}!</CardTitle>
					</CardHeader>
					<CardContent>
						<p className='text-gray-600 dark:text-gray-300'>
							Email: {user?.email}
						</p>
						{user?.department && (
							<p className='text-gray-600 dark:text-gray-300'>
								Department: {user.department}
							</p>
						)}
						{user?.role === 'admin' && (
							<p className='mt-2 text-sm text-blue-600 dark:text-blue-400'>
								Admin Access
							</p>
						)}
					</CardContent>
				</Card>

				<ResumeUpload />
				<ResumeList />
			</main>
		</div>
	)
}
