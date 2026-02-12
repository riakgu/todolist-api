import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { UserRepository } from './user.repository';
import { type UpdateProfileRequest, UserResponse } from './dto';

@Injectable()
export class UserService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private logger: Logger,
    private userRepository: UserRepository,
  ) {}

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

    this.logger.debug(`Updated profile with id ${id}`);

    return UserResponse.fromUser(updatedUser);
  }
}
