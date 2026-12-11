import { BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Device, DeviceGrade, DeviceStatus } from '../devices/device.entity';
import { SparePart } from '../parts/spare-part.entity';
import { Role, User } from '../users/user.entity';
import { Intervention } from './intervention.entity';
import { InterventionsService } from './interventions.service';

describe('InterventionsService', () => {
  it('creates an intervention, deducts stock, and sets device status to REPAIRING', async () => {
    const technician: User = {
      id: 7,
      email: 'tech@repair.com',
      password: 'hashed',
      username: 'tech1',
      role: Role.TECH,
      interventions: [],
    };
    const device: Device = {
      id: 1,
      serialNumber: 'IPH-14-001',
      brand: 'Apple',
      model: 'iPhone 14',
      status: DeviceStatus.PENDING,
      grade: DeviceGrade.NONE,
      interventions: [],
    };
    const part: SparePart = {
      id: 1,
      name: 'Écran OLED',
      stock: 10,
      price: 120,
    };

    const manager = {
      findOne: jest.fn().mockImplementation(async (entity) => {
        if (entity === User) return technician;
        if (entity === Device) return device;
        return null;
      }),
      findBy: jest.fn().mockResolvedValue([part]),
      save: jest.fn().mockImplementation(async (_entity, data) => ({
        id: 100,
        date: new Date(),
        ...data,
      })),
      create: jest.fn().mockImplementation((_entity, data) => data),
    };

    const dataSource = {
      transaction: jest.fn().mockImplementation(async (cb) => cb(manager)),
    } as unknown as DataSource;

    const service = new InterventionsService(dataSource);
    const result = await service.create(
      {
        deviceId: 1,
        description: 'Replaced broken OLED screen',
        sparePartIds: [1],
      },
      7,
    );

    expect(part.stock).toBe(9);
    expect(device.status).toBe(DeviceStatus.REPAIRING);
    expect(result.technician.id).toBe(7);
    expect(result.device.status).toBe(DeviceStatus.REPAIRING);
    expect(manager.save).toHaveBeenCalledWith(SparePart, part);
    expect(manager.save).toHaveBeenCalledWith(Device, device);
    expect(manager.save).toHaveBeenCalledWith(Intervention, expect.any(Object));
  });

  it('throws BadRequestException when spare part stock is insufficient and does not save', async () => {
    const technician = { id: 7, role: Role.TECH } as User;
    const device = { id: 1, status: DeviceStatus.PENDING } as Device;
    const part: SparePart = {
      id: 1,
      name: 'Écran OLED',
      stock: 0,
      price: 120,
    };

    const manager = {
      findOne: jest.fn().mockImplementation(async (entity) => {
        if (entity === User) return technician;
        if (entity === Device) return device;
        return null;
      }),
      findBy: jest.fn().mockResolvedValue([part]),
      save: jest.fn(),
      create: jest.fn(),
    };

    const dataSource = {
      transaction: jest.fn().mockImplementation(async (cb) => cb(manager)),
    } as unknown as DataSource;

    const service = new InterventionsService(dataSource);

    await expect(
      service.create(
        {
          deviceId: 1,
          description: 'Replaced broken OLED screen',
          sparePartIds: [1],
        },
        7,
      ),
    ).rejects.toThrow(BadRequestException);

    expect(part.stock).toBe(0);
    expect(device.status).toBe(DeviceStatus.PENDING);
    expect(manager.save).not.toHaveBeenCalled();
  });
});
