import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  title: string;

  @Column({ nullable: true })
  name: string;

  @Column({ default: 'General' })
  category: string;

  @Column('decimal')
  price: number;

  @Column('decimal', { default: 0 })
  original_price: number;

  @Column({ default: 0 })
  stock: number;

  @Column({ default: 'https://placehold.co/600x400?text=Product' })
  image_url: string;

  @Column({ default: '' })
  description: string;
}
