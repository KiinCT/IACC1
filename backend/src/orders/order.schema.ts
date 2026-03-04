import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type OrderDocument = HydratedDocument<Order>;

@Schema({ _id: false })
export class OrderImage {
  @Prop({ required: true })
  originalUrl!: string;

  @Prop({ required: true })
  previewUrl!: string;
}

@Schema({ timestamps: true, versionKey: false })
export class Order {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, trim: true })
  phone!: string;

  @Prop({ required: true, trim: true })
  address!: string;

  @Prop({ type: [OrderImage], required: true })
  images!: OrderImage[];

  @Prop({ default: 0 })
  totalPrice!: number;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
