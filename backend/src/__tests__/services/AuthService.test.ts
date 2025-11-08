import { AuthService } from '../../services/AuthService';
import { userRepository } from '../../repositories/UserRepository';
import bcrypt from 'bcrypt';

jest.mock('../../repositories/UserRepository');
jest.mock('bcrypt');

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Password123!',
        fullName: 'Test User',
      };

      (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      (userRepository.create as jest.Mock).mockResolvedValue({
        _id: 'userId',
        email: userData.email,
        fullName: userData.fullName,
        role: 'user',
        toObject: () => ({
          _id: 'userId',
          email: userData.email,
          fullName: userData.fullName,
          role: 'user',
        }),
      });
      (userRepository.addRefreshToken as jest.Mock).mockResolvedValue(undefined);

      const result = await authService.register(userData);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(userRepository.create).toHaveBeenCalled();
    });
  });
});

