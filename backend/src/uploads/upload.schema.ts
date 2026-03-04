import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UploadDocument = HydratedDocument<Upload>;

@Schema({ timestamps: true, versionKey: false })
export class Upload {
  @Prop({ required: true })
  originalName!: string;

  @Prop({ required: true })
  filename!: string;

  @Prop({ required: true })
  mimetype!: string;

  @Prop({ required: true })
  size!: number;

  @Prop({ required: true })
  originalUrl!: string;

  @Prop({ required: true })
  previewUrl!: string;
}

export const UploadSchema = SchemaFactory.createForClass(Upload);
