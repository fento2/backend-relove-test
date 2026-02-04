import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async findUserByEmail(email: string) {
    return this.userModel.findOne({ email });
  }

  async findUserByEmailWithPassword(email: string) {
    return this.userModel.findOne({ email }).select('+passwordHash');
  }

  async createUser(data: CreateUserDto) {
    return this.userModel.create(data);
  }

  async findUserById(_id: string) {
    return this.userModel.findOne({ _id });
  }
  async findAllUser() {
    return this.userModel.find();
  }
}
