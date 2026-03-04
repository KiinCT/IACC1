import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  OrderStateService,
  PaymentMethod,
  ShippingInfo,
  SizeOption,
} from '../../services/order-state.service';
import { OrderService } from '../../services/order.service';
import { UploadedImage, UploadService } from '../../services/upload.service';

interface PreviewItem {
  file: File;
  url: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './order-wizard.page.html',
  styleUrls: ['./order-wizard.page.css'],
})
export class OrderWizardPageComponent implements OnDestroy {
  readonly sizeOptions: SizeOption[] = [
    { label: '20x20', unitPrice: 89000 },
    { label: '20x30', unitPrice: 109000 },
    { label: '30x30', unitPrice: 149000 },
  ];

  readonly batchSize = 20;
  readonly phoneRegex = /^(?:\+84|0)(?:3|5|7|8|9)\d{8}$/;

  step = 0;
  loading = false;
  uploading = false;
  uploadProgress = '';
  notice = '';
  noticeType: 'success' | 'error' = 'success';

  previews: PreviewItem[] = [];

  readonly shippingForm;

  constructor(
    private readonly fb: FormBuilder,
    public readonly orderState: OrderStateService,
    private readonly uploadService: UploadService,
    private readonly orderService: OrderService,
    private readonly router: Router,
  ) {
    this.shippingForm = this.fb.group({
      fullName: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(this.phoneRegex)]],
      address: ['', [Validators.required]],
      provinceCity: ['', [Validators.required]],
      email: ['', [Validators.email]],
      note: [''],
      paymentMethod: ['cod' as PaymentMethod, [Validators.required]],
    });

    this.previews = this.orderState.localFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    if (this.orderState.shippingInfo) {
      this.shippingForm.patchValue({
        ...this.orderState.shippingInfo,
        paymentMethod: this.orderState.paymentMethod,
      });
    }

    this.shippingForm.controls.paymentMethod.valueChanges.subscribe((value) => {
      if (value) {
        this.orderState.paymentMethod = value;
      }
    });
  }

  get selectedSize(): SizeOption | null {
    return this.orderState.sizeOption;
  }

  get selectedPaymentMethod(): PaymentMethod {
    return (this.shippingForm.controls.paymentMethod.value as PaymentMethod) ?? 'cod';
  }

  get transferNote(): string {
    const phone = this.shippingForm.controls.phone.value || 'phone';
    return `IACC-${phone}-${this.orderState.qty}`;
  }

  get canContinue(): boolean {
    if (this.step === 0) return this.orderState.qty > 0;
    if (this.step === 1) return Boolean(this.selectedSize);
    return false;
  }

  get hasPricing(): boolean {
    return this.orderState.qty > 0 && Boolean(this.selectedSize);
  }

  async goBack(): Promise<void> {
    if (this.step > 0) {
      this.step -= 1;
      return;
    }

    await this.router.navigate(['/']);
  }

  continueFlow(): void {
    if (this.canContinue) {
      this.step += 1;
    }
  }

  openPicker(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];

    if (!files.length) return;

    this.orderState.localFiles = [...this.orderState.localFiles, ...files];

    this.previews = [
      ...this.previews,
      ...files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    ];

    input.value = '';
  }

  removePhoto(index: number): void {
    const [removed] = this.previews.splice(index, 1);

    if (removed) {
      URL.revokeObjectURL(removed.url);

      this.orderState.localFiles = this.orderState.localFiles.filter(
        (file) => file !== removed.file,
      );

      this.previews = [...this.previews];
    }
  }

  selectSize(size: SizeOption): void {
    this.orderState.sizeOption = size;
  }

  async placeOrder(): Promise<void> {
    if (this.shippingForm.invalid || !this.selectedSize || this.orderState.qty === 0) {
      this.shippingForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.uploading = true;
    this.showNotice('');

    try {
      const shipping = this.shippingForm.getRawValue() as ShippingInfo & {
        paymentMethod: PaymentMethod;
      };

      this.orderState.shippingInfo = {
        fullName: shipping.fullName,
        phone: shipping.phone,
        address: shipping.address,
        provinceCity: shipping.provinceCity,
        email: shipping.email,
        note: shipping.note,
      };

      this.orderState.paymentMethod = shipping.paymentMethod;

      const uploadedImages = await this.uploadInBatches(this.orderState.localFiles);
      this.orderState.uploadedImages = uploadedImages;

      await firstValueFrom(
        this.orderService.createOrder({
          name: shipping.fullName,
          phone: shipping.phone,
          address: `${shipping.address}, ${shipping.provinceCity}`,
          images: uploadedImages,
          totalPrice: this.orderState.total,
        }),
      );

      this.showNotice('Đặt hàng thành công!', 'success');

      this.orderState.reset();
      this.cleanupPreviews();

      await this.router.navigate(['/order/confirmation']);
    } catch {
      this.showNotice('Có lỗi khi đặt hàng. Vui lòng thử lại.', 'error');
    } finally {
      this.loading = false;
      this.uploading = false;
      this.uploadProgress = '';
    }
  }

  ngOnDestroy(): void {
    this.cleanupPreviews();
  }

  private async uploadInBatches(files: File[]): Promise<UploadedImage[]> {
    const batches: File[][] = [];

    for (let i = 0; i < files.length; i += this.batchSize) {
      batches.push(files.slice(i, i + this.batchSize));
    }

    const output: UploadedImage[] = [];

    for (let i = 0; i < batches.length; i++) {
      this.uploadProgress = `Uploading ${Math.min(
        (i + 1) * this.batchSize,
        files.length,
      )}/${files.length} photos...`;

      const result = await firstValueFrom(this.uploadService.uploadBatch(batches[i]));
      output.push(...result);
    }

    return output;
  }

  private cleanupPreviews(): void {
    this.previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    this.previews = [];
  }

  private showNotice(message: string, type: 'success' | 'error' = 'success'): void {
    this.notice = message;
    this.noticeType = type;
  }
}