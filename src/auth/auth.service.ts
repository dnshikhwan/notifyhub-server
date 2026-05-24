import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { UsersService } from 'src/users/users.service';
import { SignUpDto } from './dtos/signUp.dto';
import { LoginDto } from './dtos/login.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signUp(dto: SignUpDto) {
    const { email, password } = dto;

    // check if user with given email already exists
    const existing = await this.usersService.findByEmail(email);
    if (existing) throw new ConflictException('Account already exists');

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.usersService.create({
      email,
      password: hashedPassword,
    });

    return user;
  }

  async login(dto: LoginDto) {
    const { email, password } = dto;

    // check if user with email exists in db
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid email or password');

    // compare password
    if (!(await bcrypt.compare(password, user.password)))
      throw new UnauthorizedException('Invalid email or password');

    // assign access and refresh token
    const accessToken = this.jwtService.sign({
      email: user.email,
      sub: user.id,
    });

    return { accessToken };
  }
}
