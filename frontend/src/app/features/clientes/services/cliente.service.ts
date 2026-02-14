import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../../core/models/api-response.model';
import { Cliente } from '../models/cliente.model';

@Injectable({
  providedIn: 'root',
})
export class ClienteService {

  private apiService = inject(ApiService);
  private endpoint = 'clientes';

  obtenerClientes(): Observable<ApiResponse<Cliente[]>> {
    return this.apiService.get(`${this.endpoint}`);
  }

  obtenerClientePorId(id: number): Observable<ApiResponse<Cliente>> {
    return this.apiService.get(`${this.endpoint}/${id}`);
  }

  crearCliente(cliente: Cliente): Observable<ApiResponse<Cliente>> {
    return this.apiService.post(`${this.endpoint}`, cliente);
  }

  actualizarCliente(id: number, cliente: Cliente): Observable<ApiResponse<Cliente>> {
    return this.apiService.put(`${this.endpoint}/${id}`, cliente);
  }

  eliminarCliente(id: number): Observable<ApiResponse<null>> {
    return this.apiService.delete(`${this.endpoint}/${id}`);
  }
}
