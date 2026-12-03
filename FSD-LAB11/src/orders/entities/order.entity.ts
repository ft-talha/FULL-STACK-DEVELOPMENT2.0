import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('jsonb', { nullable: true })
  customer: any;

  @Column('jsonb', { nullable: true })
  items: any;

  @Column('decimal', { default: 0 })
  totalAmount: number;

  @Column({ default: 'Placed' })
  status: string;
}
