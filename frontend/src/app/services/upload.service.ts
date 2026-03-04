import { Injectable } from '@angular/core';
import { from, Observable } from 'rxjs';
import { supabase } from '../lib/supabase';

export interface UploadedImage {
  originalUrl: string;
  previewUrl: string;
  originalPath: string; // path (filename) in Storage bucket "original"
  previewPath: string;  // path (filename) in Storage bucket "previews"
}

@Injectable({ providedIn: 'root' })
export class UploadService {
  uploadBatch(files: File[]): Observable<UploadedImage[]> {
    return from(this.uploadBatchAsync(files));
  }

  private async uploadBatchAsync(files: File[]): Promise<UploadedImage[]> {
    const results: UploadedImage[] = [];
    for (const file of files) {
      results.push(await this.uploadOne(file));
    }
    return results;
  }

  private async uploadOne(file: File): Promise<UploadedImage> {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const baseName = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;

    // 1) Upload original
    const originalName = `${baseName}.${ext}`;
    const upOriginal = await supabase.storage.from('original').upload(originalName, file, {
      upsert: false,
      contentType: file.type || undefined,
    });
    if (upOriginal.error) throw upOriginal.error;

    // 2) Create + upload preview (webp)
    const previewBlob = await this.makePreviewWebp(file, 900, 0.82);
    const previewName = `${baseName}.webp`;
    const upPreview = await supabase.storage.from('previews').upload(previewName, previewBlob, {
      upsert: false,
      contentType: 'image/webp',
    });
    if (upPreview.error) throw upPreview.error;

    const originalUrl = supabase.storage.from('original').getPublicUrl(originalName).data.publicUrl;
    const previewUrl = supabase.storage.from('previews').getPublicUrl(previewName).data.publicUrl;

    return {
      originalUrl,
      previewUrl,
      originalPath: originalName,
      previewPath: previewName,
    };
  }

  private async makePreviewWebp(file: File, maxSize: number, quality: number): Promise<Blob> {
    const img = await this.loadImage(file);
    const { width, height } = this.fitWithin(img.width, img.height, maxSize);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Cannot get 2D context');

    // Draw scaled
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', quality),
    );

    if (!blob) throw new Error('Failed to create preview image');
    return blob;
  }

  private fitWithin(w: number, h: number, max: number) {
    if (w <= max && h <= max) return { width: w, height: h };
    const scale = Math.min(max / w, max / h);
    return { width: Math.round(w * scale), height: Math.round(h * scale) };
  }

  private loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load image'));
      };
      img.src = url;
    });
  }
}
