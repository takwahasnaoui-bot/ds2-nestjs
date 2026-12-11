import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePartDto } from './dto/create-part.dto';
import { UpdatePartDto } from './dto/update-part.dto';
import { SparePart } from './spare-part.entity';

@Injectable()
export class PartsService {
  constructor(
    @InjectRepository(SparePart)
    private readonly partsRepository: Repository<SparePart>,
  ) {}

  findAll(): Promise<SparePart[]> {
    return this.partsRepository.find();
  }

  create(createPartDto: CreatePartDto): Promise<SparePart> {
    const part = this.partsRepository.create(createPartDto);
    return this.partsRepository.save(part);
  }

  async update(id: number, updatePartDto: UpdatePartDto): Promise<SparePart> {
    const part = await this.partsRepository.findOne({ where: { id } });
    if (!part) {
      throw new NotFoundException(`Spare part #${id} not found`);
    }

    if (updatePartDto.stock !== undefined) {
      part.stock = updatePartDto.stock;
    }
    if (updatePartDto.price !== undefined) {
      part.price = updatePartDto.price;
    }

    return this.partsRepository.save(part);
  }

  async remove(id: number): Promise<{ message: string }> {
    const result = await this.partsRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Spare part #${id} not found`);
    }
    return { message: `Spare part #${id} deleted` };
  }
}
