import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Device, DeviceGrade, DeviceStatus } from './device.entity';
import { CreateDeviceDto } from './dto/create-device.dto';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(Device)
    private readonly devicesRepository: Repository<Device>,
  ) {}

  create(createDeviceDto: CreateDeviceDto): Promise<Device> {
    const device = this.devicesRepository.create({
      ...createDeviceDto,
      status: DeviceStatus.PENDING,
      grade: DeviceGrade.NONE,
    });
    return this.devicesRepository.save(device);
  }

  findAll(): Promise<Device[]> {
    return this.devicesRepository.find();
  }

  async remove(id: number): Promise<{ message: string }> {
    const result = await this.devicesRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Device #${id} not found`);
    }
    return { message: `Device #${id} deleted` };
  }
}
