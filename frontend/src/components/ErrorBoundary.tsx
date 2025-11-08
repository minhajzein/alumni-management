import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'

interface Props {
	children: ReactNode
}

interface State {
	hasError: boolean
	error: Error | null
}

class ErrorBoundary extends Component<Props, State> {
	constructor(props: Props) {
		super(props)
		this.state = { hasError: false, error: null }
	}

	static getDerivedStateFromError(error: Error): State {
		return { hasError: true, error }
	}

	componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
		console.error('Error caught by boundary:', error, errorInfo)
	}

	render(): ReactNode {
		if (this.state.hasError) {
			return (
				<div className='min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4'>
					<Card className='w-full max-w-md'>
						<CardHeader>
							<CardTitle>Something went wrong</CardTitle>
						</CardHeader>
						<CardContent className='space-y-4'>
							<p className='text-gray-600 dark:text-gray-400'>
								{this.state.error?.message || 'An unexpected error occurred'}
							</p>
							<Button
								onClick={() => {
									this.setState({ hasError: false, error: null })
									window.location.href = '/'
								}}
								className='w-full'
							>
								Go to Home
							</Button>
						</CardContent>
					</Card>
				</div>
			)
		}

		return this.props.children
	}
}

export default ErrorBoundary
