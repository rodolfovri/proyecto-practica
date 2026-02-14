import { Mascota } from "./mascota.model";

export interface Cliente {
  id: number;
  nombres: string;
  apellidos: string;
  dni: string;
  telefono: string | null;
  email: string;
  direccion: string | null;
  estado: string;
  created_at: Date;
  updated_at: Date;
  mascotas: Mascota[];
}
