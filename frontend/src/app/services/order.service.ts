import { Injectable } from '@angular/core';
import { from, Observable } from 'rxjs';
import { supabase } from '../lib/supabase';

export interface OrderImagePayload {
  originalUrl: string;
  previewUrl: string;
  originalPath: string;
  previewPath: string;
}

export interface CreateOrderPayload {
  name: string;
  phone: string;
  address: string;
  images: OrderImagePayload[];
  totalPrice?: number;
}

export interface OrderItem {
  id: string;
  name: string;
  phone: string;
  address: string;
  images: OrderImagePayload[];
  totalPrice?: number;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  createOrder(payload: CreateOrderPayload): Observable<{ id: string }> {
    return from(this.createOrderAsync(payload));
  }

  getOrders(): Observable<OrderItem[]> {
    return from(this.getOrdersAsync());
  }

  getOrderById(id: string): Observable<OrderItem> {
    return from(this.getOrderByIdAsync(id));
  }

  // ZIP download was implemented in NestJS backend. With Supabase-only deployment,
  // this feature requires a server function (Netlify Function / Edge Function).
  downloadOrderZip(_id: string): Observable<Blob> {
    return from(Promise.reject(new Error('ZIP download is not available in Supabase-only mode.')));
  }

  deleteOrder(id: string): Observable<{ message: string }> {
    return from(this.deleteOrderAsync(id));
  }

  private async createOrderAsync(payload: CreateOrderPayload): Promise<{ id: string }> {
    const { data: order, error } = await supabase
      .from('orders')
      .insert({
        name: payload.name,
        phone: payload.phone,
        address: payload.address,
        total_price: payload.totalPrice ?? null,
      })
      .select('id')
      .single();

    if (error) throw error;
    if (!order?.id) throw new Error('Failed to create order');

    const rows = payload.images.map((img) => ({
      order_id: order.id,
      original_path: img.originalPath,
      preview_path: img.previewPath,
    }));

    const { error: err2 } = await supabase.from('order_images').insert(rows);
    if (err2) throw err2;

    return { id: order.id };
  }

  private async getOrdersAsync(): Promise<OrderItem[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('id,name,phone,address,total_price,created_at,order_images(original_path,preview_path)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((row: any) => this.mapOrderRow(row));
  }

  private async getOrderByIdAsync(id: string): Promise<OrderItem> {
    const { data, error } = await supabase
      .from('orders')
      .select('id,name,phone,address,total_price,created_at,order_images(original_path,preview_path)')
      .eq('id', id)
      .single();

    if (error) throw error;
    return this.mapOrderRow(data as any);
  }

  private async deleteOrderAsync(id: string): Promise<{ message: string }> {
    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (error) throw error;
    return { message: 'Deleted' };
  }

  private mapOrderRow(row: any): OrderItem {
    const imgs = (row.order_images || []).map((img: any) => {
      const originalPath = img.original_path;
      const previewPath = img.preview_path;

      const originalUrl =
        supabase.storage.from('original').getPublicUrl(originalPath).data.publicUrl;
      const previewUrl =
        supabase.storage.from('previews').getPublicUrl(previewPath).data.publicUrl;

      return {
        originalUrl,
        previewUrl,
        originalPath,
        previewPath,
      } as OrderImagePayload;
    });

    return {
      id: row.id,
      name: row.name,
      phone: row.phone,
      address: row.address,
      images: imgs,
      totalPrice: row.total_price ?? undefined,
      createdAt: row.created_at,
    };
  }
}
