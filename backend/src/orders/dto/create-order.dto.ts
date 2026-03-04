import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class OrderImageDto {
  @IsString()
  originalUrl!: string;

  @IsString()
  previewUrl!: string;
}

export class CreateOrderDto {
  @IsString()
  @MaxLength(120)
  name!: string;

  @IsString()
  @MaxLength(40)
  phone!: string;

  @IsString()
  @MaxLength(300)
  address!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderImageDto)
  images!: OrderImageDto[];

  @IsOptional()
  @IsNumber()
  totalPrice?: number;
}
