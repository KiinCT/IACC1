import { Injectable } from '@angular/core';

export interface SizeOption {
  label: string;
  unitPrice: number;
}

export interface UploadedImageRef {
  originalUrl: string;
  previewUrl: string;
}

export interface ShippingInfo {
  fullName: string;
  phone: string;
  address: string;
  provinceCity: string;
  email?: string;
  note?: string;
}

export type PaymentMethod = 'bank_transfer' | 'cod';

@Injectable({ providedIn: 'root' })
export class OrderStateService {
  localFiles: File[] = [];
  uploadedImages: UploadedImageRef[] = [];
  sizeOption: SizeOption | null = null;
  shippingInfo: ShippingInfo | null = null;
  paymentMethod: PaymentMethod = 'cod';

  get qty(): number {
    return this.localFiles.length;
  }

  get unitPrice(): number {
    return this.sizeOption?.unitPrice ?? 0;
  }

  get total(): number {
    return this.qty * this.unitPrice;
  }

  reset(): void {
    this.localFiles = [];
    this.uploadedImages = [];
    this.sizeOption = null;
    this.shippingInfo = null;
    this.paymentMethod = 'cod';
  }
}
