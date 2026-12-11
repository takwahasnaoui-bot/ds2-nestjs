import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Device } from '../devices/device.entity';
import { User } from '../users/user.entity';
import { SparePart } from '../parts/spare-part.entity';

@Entity('interventions')
export class Intervention {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  date: Date;

  @Column()
  description: string;

  @ManyToOne(() => Device, (device) => device.interventions, {
    onDelete: 'CASCADE',
  })
  device: Device;

  @ManyToOne(() => User, (user) => user.interventions)
  technician: User;

  @ManyToMany(() => SparePart)
  @JoinTable()
  spareParts: SparePart[];
}
