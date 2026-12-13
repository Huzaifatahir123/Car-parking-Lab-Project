
import {
  Injectable,
  ConflictException,
   BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { UpdateOperatorDto } from './dto/update-operator.dto.js';
import { CreateOperatorDto } from './dto/create-operator.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity.js';
import { UserRole } from './enums/user-role.enum.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly configService: ConfigService,
  ) {}
  async createOperator(dto: CreateOperatorDto): Promise<User> {
  const existingUser = await this.userRepository.findOne({
    where: { email: dto.email },
  });

  if (existingUser) {
    throw new ConflictException('Email already exists');
  }

  const hashedPassword = await bcrypt.hash(dto.password, 12);

  const operator = this.userRepository.create({
    fullName: dto.fullName,
    email: dto.email,
    password: hashedPassword,
    role: UserRole.OPERATOR,
    isActive: true,
  });

  const savedOperator = await this.userRepository.save(operator);

  return savedOperator;
}

  async createAdmin(): Promise<User> {
    const email = this.configService.get<string>('ADMIN_EMAIL');
    const password = this.configService.get<string>('ADMIN_PASSWORD');
    const fullName = this.configService.get<string>('ADMIN_NAME');

    if (!email || !password || !fullName) {
      throw new Error('Admin environment credentials are missing');
    }

    const existingAdmin = await this.userRepository.findOne({
      where: { email },
    });

    if (existingAdmin) {
      return existingAdmin;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = this.userRepository.create({
      fullName,
      email,
      password: hashedPassword,
      role: UserRole.ADMIN,
      isActive: true,
    });

    return this.userRepository.save(admin);
  }
  async findAllOperators(search?: string): Promise<User[]> {
  const query = this.userRepository
    .createQueryBuilder('user')
    .where('user.role = :role', { role: UserRole.OPERATOR });

  if (search) {
    query.andWhere(
      '(user.fullName ILIKE :search OR user.email ILIKE :search)',
      { search: `%${search}%` },
    );
  }

  return query
    .orderBy('user.createdAt', 'DESC')
    .getMany();
}
async findOperatorById(id: string): Promise<User> {
  const operator = await this.userRepository.findOne({
    where: {
      id,
      role: UserRole.OPERATOR,
    },
  });

  if (!operator) {
    throw new NotFoundException('Operator not found');
  }

  return operator;
}
async updateOperator(
  id: string,
  dto: UpdateOperatorDto,
): Promise<User> {
  const operator = await this.userRepository.findOne({
    where: {
      id,
      role: UserRole.OPERATOR,
    },
  });

  if (!operator) {
    throw new NotFoundException('Operator not found');
  }

  if (Object.keys(dto).length === 0) {
    throw new BadRequestException('Provide at least one field to update');
  }

  if (dto.email && dto.email !== operator.email) {
    const existingUser = await this.userRepository.findOne({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    operator.email = dto.email;
  }

  if (dto.fullName !== undefined) {
    operator.fullName = dto.fullName;
  }

  if (dto.password) {
    operator.password = await bcrypt.hash(dto.password, 12);
  }

  return this.userRepository.save(operator);
}
async updateOperatorStatus(
  id: string,
  isActive: boolean,
): Promise<User> {
  const operator = await this.userRepository.findOne({
    where: {
      id,
      role: UserRole.OPERATOR,
    },
  });

  if (!operator) {
    throw new NotFoundException('Operator not found');
  }

  operator.isActive = isActive;

  return this.userRepository.save(operator);
}
}
