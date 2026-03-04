import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
const archiver: any = require('archiver');
import { createReadStream, existsSync } from 'fs';
import { join } from 'path';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OrdersService } from './orders.service';

@UseGuards(JwtAuthGuard)
@Controller('admin/orders')
export class AdminOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get(':id/download-zip')
  async downloadZip(@Param('id') id: string, @Res() res: Response): Promise<void> {
    const order = await this.ordersService.findById(id);

    if (!order.images?.length) {
      throw new NotFoundException('Order has no images');
    }

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="order_${id}.zip"`);

    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.on('error', (err: Error) => {
      throw err;
    });

    archive.pipe(res);

    order.images.forEach((image, index) => {
      const filename = image.originalUrl.split('/').pop();
      if (!filename) return;
      const filePath = join(process.cwd(), 'uploads', 'original', filename);
      if (!existsSync(filePath)) return;
      const zipEntryName = `${index + 1}-${filename}`;
      archive.append(createReadStream(filePath), { name: zipEntryName });
    });

    await archive.finalize();
  }
}
