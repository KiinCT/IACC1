import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-image-uploader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <label
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave()"
      (drop)="onDrop($event)"
      [class.border-black]="dragging"
      class="block rounded-2xl border-2 border-dashed border-gray-300 p-10 text-center transition-colors hover:border-gray-400"
    >
      <input type="file" accept="image/*" multiple class="hidden" (change)="onSelect($event)" [disabled]="remainingSlots === 0" />
      <p class="text-xl font-semibold">Drag & drop your photos</p>
      <p class="mt-2 text-sm text-gray-500">or click to browse ({{ remainingSlots }} slots left)</p>
    </label>
  `,
})
export class ImageUploaderComponent {
  @Input() remainingSlots = 9;
  @Output() filesAdded = new EventEmitter<File[]>();

  dragging = false;

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging = true;
  }

  onDragLeave(): void {
    this.dragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging = false;
    const files = Array.from(event.dataTransfer?.files ?? []);
    this.emitImageFiles(files);
  }

  onSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    this.emitImageFiles(files);
    input.value = '';
  }

  private emitImageFiles(files: File[]): void {
    if (this.remainingSlots <= 0) return;
    const imagesOnly = files.filter((file) => file.type.startsWith('image/')).slice(0, this.remainingSlots);
    if (imagesOnly.length) {
      this.filesAdded.emit(imagesOnly);
    }
  }
}
