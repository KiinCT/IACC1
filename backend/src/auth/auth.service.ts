import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Admin, AdminDocument } from './admin.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Admin.name) private readonly adminModel: Model<AdminDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<{ message: string }> {
    const exists = await this.adminModel.findOne({ email: dto.email.toLowerCase() }).exec();
    if (exists) throw new BadRequestException('Admin already exists');
    const password = await bcrypt.hash(dto.password, 10);
    await this.adminModel.create({ email: dto.email, password });
    return { message: 'Admin registered' };
  }

  async login(dto: LoginDto): Promise<{ accessToken: string; admin: { id: string; email: string } }> {
    const admin = await this.adminModel.findOne({ email: dto.email.toLowerCase() }).exec();
    if (!admin) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(dto.password, admin.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    const accessToken = await this.jwtService.signAsync({ sub: admin._id.toString(), email: admin.email });
    return { accessToken, admin: { id: admin._id.toString(), email: admin.email } };
  }

  async findById(id: string): Promise<AdminDocument | null> {
    return this.adminModel.findById(id).exec();
  }
}