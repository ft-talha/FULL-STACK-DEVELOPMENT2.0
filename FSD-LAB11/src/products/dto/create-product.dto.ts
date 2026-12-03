export class CreateProductDto {
  title?: string;
  name?: string;
  category?: string;
  price: number;
  original_price?: number;
  stock?: number;
  image_url?: string;
  description?: string;
}
