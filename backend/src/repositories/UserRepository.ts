import User, { IUser } from '../models/User';

export class UserRepository {
  async findByEmail(email: string, includePassword = false): Promise<IUser | null> {
    const query = User.findOne({ email: email.toLowerCase() });
    if (includePassword) {
      query.select('+password +refreshTokens');
    }
    return query.exec();
  }

  async findById(id: string, includePassword = false): Promise<IUser | null> {
    const query = User.findById(id);
    if (!includePassword) {
      query.select('-password -refreshTokens');
    }
    return query.exec();
  }

  async create(userData: Partial<IUser>): Promise<IUser> {
    const user = new User(userData);
    return user.save();
  }

  async update(id: string, updateData: Partial<IUser>): Promise<IUser | null> {
    return User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .select('-password -refreshTokens')
      .exec();
  }

  async addRefreshToken(userId: string, token: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $push: { refreshTokens: token },
    }).exec();
  }

  async removeRefreshToken(userId: string, token: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $pull: { refreshTokens: token },
    }).exec();
  }

  async removeAllRefreshTokens(userId: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $set: { refreshTokens: [] },
    }).exec();
  }

  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      password: hashedPassword,
      $set: { refreshTokens: [] }, // Invalidate all refresh tokens
    }).exec();
  }
}

export const userRepository = new UserRepository();
