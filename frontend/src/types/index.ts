export interface User {
	_id: string
	email: string
	role: 'user' | 'admin'
	fullName: string
	department?: string
	yearOfPassing?: number
	careerInterests?: string[]
	contactNumber?: string
	isVerified: boolean
}

export interface Resume {
	_id: string
	userId: string
	fileName: string
	originalName: string
	fileSize: number
	uploadDate: string
	metadata: {
		department?: string
		yearOfPassing?: number
		skills?: string[]
	}
	downloadCount: number
	lastDownloadedAt?: string
}

export interface ApiResponse<T = unknown> {
	success: boolean
	data?: T
	message?: string
	error?: string
}

export interface PaginatedResponse<T> {
	data: T[]
	pagination: {
		page: number
		limit: number
		total: number
		totalPages: number
	}
}

export interface LoginCredentials {
	email: string
	password: string
	rememberMe?: boolean
}

export interface RegisterData {
	email: string
	password: string
	fullName: string
	department?: string
	yearOfPassing?: number
	careerInterests?: string[]
	contactNumber?: string
}
