import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipe/zod-validation.pipe';
import {
  type UpdateProfileRequest,
  UpdateProfileSchema,
  type UpdatePasswordRequest,
  UpdatePasswordSchema,
} from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserService } from './user.service';
import { type JwtAuthRequest } from '../auth/jwt.strategy';
import { ApiResponse } from '../common/dto/api-response';

@Controller('/api/users')
export class UserController {
  constructor(private userService: UserService) {}

  @UseGuards(JwtAuthGuard)
  @Get('/me')
  @HttpCode(HttpStatus.OK)
  async getProfile(@Req() request: JwtAuthRequest) {
    const user = await this.userService.getProfile(request.user.userId);

    return ApiResponse.success(user, 'Current user', HttpStatus.OK);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('/me')
  @HttpCode(HttpStatus.OK)
  async updateProfile(
    @Req() jwtAuthRequest: JwtAuthRequest,
    @Body(new ZodValidationPipe(UpdateProfileSchema))
    request: UpdateProfileRequest,
  ) {
    const user = await this.userService.updateProfile(
      jwtAuthRequest.user.userId,
      request,
    );

    return ApiResponse.success(
      user,
      'User updated successfully.',
      HttpStatus.OK,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch('/me/password')
  @HttpCode(HttpStatus.OK)
  async updatePassword(
    @Req() jwtAuthRequest: JwtAuthRequest,
    @Body(new ZodValidationPipe(UpdatePasswordSchema))
    request: UpdatePasswordRequest,
  ) {
    const user = await this.userService.updatePassword(
      jwtAuthRequest.user.userId,
      request,
    );

    return ApiResponse.success(
      user,
      'Password updated successfully.',
      HttpStatus.OK,
    );
  }
}
