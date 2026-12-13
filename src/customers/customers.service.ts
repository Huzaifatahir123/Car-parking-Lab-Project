import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';

import { Customer } from './entities/customer.entity.js';
import { CreateCustomerDto } from './dto/create-customer.dto.js';
import { UpdateCustomerDto } from './dto/update-customer.dto.js';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  // Create a customer
  async createCustomer(dto: CreateCustomerDto): Promise<Customer> {
    const existingCustomer = await this.customerRepository.findOne({
      where: { phone: dto.phone },
    });

    if (existingCustomer) {
      throw new ConflictException('Phone number already registered');
    }

    const customer = this.customerRepository.create(dto);

    return this.customerRepository.save(customer);
  }

  // Get all customers, with optional name/phone search
  async getAllCustomers(search?: string): Promise<Customer[]> {
    if (!search) {
      return this.customerRepository.find({
        order: { createdAt: 'DESC' },
      });
    }

    return this.customerRepository.find({
      where: [
        { fullName: ILike(`%${search}%`) },
        { phone: ILike(`%${search}%`) },
      ],
      order: { createdAt: 'DESC' },
    });
  }

  // Get one customer
  async getCustomerById(id: string): Promise<Customer> {
    const customer = await this.customerRepository.findOne({
      where: { id },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  // Update customer
  async updateCustomer(
    id: string,
    dto: UpdateCustomerDto,
  ): Promise<Customer> {
    const customer = await this.getCustomerById(id);

    if (dto.phone && dto.phone !== customer.phone) {
      const existingCustomer = await this.customerRepository.findOne({
        where: { phone: dto.phone },
      });

      if (existingCustomer) {
        throw new ConflictException('Phone number already registered');
      }
    }

    Object.assign(customer, dto);

    return this.customerRepository.save(customer);
  }
}