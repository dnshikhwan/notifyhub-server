import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dtos/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  async findByEmail(email: string) {
    return this.userRepository.findOneBy({
      email,
    });
  }

  async create(dto: CreateUserDto) {
    const { email, password } = dto;

    const user = this.userRepository.create({
      email,
      password,
    });

    await this.userRepository.save(user);
    return user;
  }
}
