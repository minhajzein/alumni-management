import { AppError } from '../../utils/AppError';

describe('AppError', () => {
  it('should create an error with status code', () => {
    const error = new AppError('Test error', 400);
    expect(error.message).toBe('Test error');
    expect(error.statusCode).toBe(400);
    expect(error.isOperational).toBe(true);
  });

  it('should default to status code 500', () => {
    const error = new AppError('Test error');
    expect(error.statusCode).toBe(500);
  });
});

