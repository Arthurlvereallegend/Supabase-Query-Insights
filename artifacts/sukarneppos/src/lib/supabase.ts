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

export type Cliente = {
  id: string;
  nombre: string;
  telefono?: string;
  created_at?: string;
};

export type PedidoItem = {
  id?: number;
  pedido_id?: string;
  producto: string;
  cantidad: number;
  precio: number;
};

export type Pedido = {
  id: string;
  cliente_id?: string;
  total: number;
  estado?: string;
  created_at?: string;
  clientes?: { nombre: string; telefono?: string };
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
