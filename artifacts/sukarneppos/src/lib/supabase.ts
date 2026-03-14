import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Producto = {
  id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  categoria?: string;
  imagen_url?: string;
  disponible?: boolean;
  created_at?: string;
};

export type Pedido = {
  id: number;
  cliente: string;
  total: number;
  estado?: string;
  corte?: string;
  kilos?: number;
  created_at?: string;
};

export type Inventario = {
  id: number;
  producto_id?: number;
  nombre: string;
  cantidad: number;
  unidad?: string;
  updated_at?: string;
};

export type Reposicion = {
  id: number;
  producto_id?: number;
  nombre: string;
  cantidad_solicitada: number;
  estado?: string;
  created_at?: string;
};
