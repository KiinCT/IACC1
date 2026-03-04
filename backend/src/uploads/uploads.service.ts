import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
const sharp: any = require('sharp');
import { join, parse } from 'path';
import { mkdir } from 'fs/promises';
import { Upload, UploadDocument } from './upload.schema';

export interface UploadedImageResponse {
  originalUrl: string;
  previewUrl: string;
}

@Injectable()
export class UploadsService {
  constructor(@InjectModel(Upload.name) private readonly uploadModel: Model<UploadDocument>) {}

  async createMany(files: Express.Multer.File[]): Promise<UploadedImageResponse[]> {
    const previewDir = join(process.cwd(), 'uploads', 'previews');
    await mkdir(previewDir, { recursive: true });

    const uploads = await Promise.all(
      files.map(async (file) => {
        const parsed = parse(file.filename);
        const previewFilename = `${parsed.name}.webp`;
        const previewPath = join(previewDir, previewFilename);

        await sharp(file.path)
          .resize({ width: 2000, height: 2000, fit: 'inside' })
          .webp({ quality: 90 })
          .toFile(previewPath);

        return {
          originalName: file.originalname,
          filename: file.filename,
          mimetype: file.mimetype,
          size: file.size,
          originalUrl: `/files/original/${file.filename}`,
          previewUrl: `/files/previews/${previewFilename}`,
        };
      }),
    );

    await this.uploadModel.insertMany(uploads);

    return uploads.map(({ originalUrl, previewUrl }) => ({ originalUrl, previewUrl }));
  }
}
