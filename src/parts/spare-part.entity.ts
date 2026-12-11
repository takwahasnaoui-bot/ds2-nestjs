import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('spare_parts')
export class SparePart {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'int' })
  stock: number;

  @Column({ type: 'float' })
  price: number;
}
