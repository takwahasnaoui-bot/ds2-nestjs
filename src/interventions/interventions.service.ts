import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { Device, DeviceStatus } from '../devices/device.entity';
import { SparePart } from '../parts/spare-part.entity';
import { User } from '../users/user.entity';
import { CreateInterventionDto } from './dto/create-intervention.dto';
import { Intervention } from './intervention.entity';

@Injectable()
export class InterventionsService {
  constructor(private readonly dataSource: DataSource) {}

  async create(createInterventionDto: CreateInterventionDto, technicianId: number) {
    return this.dataSource.transaction(async (manager) => {
      // 1. Find the connected technician
      const technician = await manager.findOne(User, {
        where: { id: technicianId },
      });
      if (!technician) {
        throw new NotFoundException(`Technician #${technicianId} not found`);
      }

      // 2. Find the requested device
      const device = await manager.findOne(Device, {
        where: { id: createInterventionDto.deviceId },
      });
      if (!device) {
        throw new NotFoundException(`Device #${createInterventionDto.deviceId} not found`);
      }

      // 3. Count how many units of each spare part are requested
      const partQuantities = new Map<number, number>();
      for (const partId of createInterventionDto.sparePartIds) {
        partQuantities.set(partId, (partQuantities.get(partId) ?? 0) + 1);
      }
      const uniquePartIds = Array.from(partQuantities.keys());

      // 4. Find all requested spare parts
      const parts = await manager.findBy(SparePart, {
        id: In(uniquePartIds),
      });

      // 5. Check that all requested spare parts exist
      if (parts.length !== uniquePartIds.length) {
        throw new NotFoundException('One or more spare parts were not found');
      }

      // 6. Check stock for every spare part before making any changes
      for (const part of parts) {
        const needed = partQuantities.get(part.id) ?? 1;
        if (part.stock < needed) {
          throw new BadRequestException(
            `Insufficient stock for spare part "${part.name}" (available: ${part.stock}, needed: ${needed})`,
          );
        }
      }

      // 7. Deduct stock of each used spare part
      for (const part of parts) {
        const needed = partQuantities.get(part.id) ?? 1;
        part.stock -= needed;
        await manager.save(SparePart, part);
      }

      // 8. Change device status to REPAIRING
      device.status = DeviceStatus.REPAIRING;
      await manager.save(Device, device);

      // 9. Create and save the intervention
      const intervention = manager.create(Intervention, {
        description: createInterventionDto.description,
        device,
        technician,
        spareParts: parts,
      });

      const saved = await manager.save(Intervention, intervention);

      return {
        id: saved.id,
        date: saved.date,
        description: saved.description,
        device: saved.device,
        technician: {
          id: technician.id,
          username: technician.username,
          email: technician.email,
          role: technician.role,
        },
        spareParts: saved.spareParts,
      };
    });
  }
}
