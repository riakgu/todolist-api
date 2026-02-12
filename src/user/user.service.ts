import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { UserRepository } from './user.repository';
import {
  type UpdateProfileRequest,
  UserResponse,
  type UpdatePasswordRequest,
} from './dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private logger: Logger,
    private userRepository: UserRepository,
  ) { }

  async getProfile(userId: number): Promise<UserResponse> {
    const user = await this.userRepository.findUserById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return UserResponse.fromUser(user);
  }

  async updateProfile(id: number, request: UpdateProfileRequest) {
    const user = await this.userRepository.findUserById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updateData: any = {};

    if (request.name) {
      updateData.name = request.name;
    }

    if (request.email && request.email !== user.email) {
      const exist = await this.userRepository.findUserByEmail(request.email);

      if (exist) {
        throw new ConflictException('Email already exists');
      }

      updateData.email = request.email;
    }

    if (Object.keys(updateData).length === 0) {
      return UserResponse.fromUser(user);
    }

    const updatedUser = await this.userRepository.update(user.id, updateData);

    this.logger.info(`Updated profile with id ${id}`);

    return UserResponse.fromUser(updatedUser);
  }

  async updatePassword(id: number, request: UpdatePasswordRequest) {
    const user = await this.userRepository.findUserById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const match = await bcrypt.compare(request.oldPassword, user.password);

    if (!match) {
      throw new BadRequestException('Current password is incorrect');
    }

    const isSamePassword = await bcrypt.compare(
      request.newPassword,
      user.password,
    );

    if (isSamePassword) {
      throw new BadRequestException(
        'New password must be different from current password',
      );
    }

    const passwordHashed = await bcrypt.hash(request.newPassword, 10);

    const updateData = { password: passwordHashed };

    const updatedUser = await this.userRepository.update(user.id, updateData);

    this.logger.info(`Updated password with id ${id}`);

    return UserResponse.fromUser(updatedUser);
  }
}
