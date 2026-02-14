export interface Mascota {
  id: number;
  cliente_id: number;
  nombre: string;
  especie: string;
  raza: string | null;
  edad: number | null;
  peso: number | null;
  sexo: string;
  estado: string;
  created_at: Date;
  updated_at: Date;
}
