import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ClienteService } from '../../services/cliente.service';
import { Cliente } from '../../models/cliente.model';
import { MatDividerModule } from '@angular/material/divider';

export interface ClienteDetailData {
  clienteId: number;
}

@Component({
  selector: 'app-cliente-detail',
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule
  ],
  templateUrl: './cliente-detail.html',
  styleUrl: './cliente-detail.css',
})
export class ClienteDetail {
  dialogRef = inject(MatDialogRef<ClienteDetail>);
  data: ClienteDetailData = inject(MAT_DIALOG_DATA);
  clienteService = inject(ClienteService);

  cliente = signal<Cliente | null>(null);
  error = signal<string | null>(null);

  ngOnInit() {
    this.loadCliente();
  }

  loadCliente() {
    this.clienteService.obtenerClientePorId(this.data.clienteId).subscribe({
      next: (response) => {
        if (response.success) {
          this.cliente.set(response.data);
        } else {
          this.error.set(response.message || 'Error al cargar el cliente');
        }
      },
      error: (err) => {
        this.error.set('Error al conectar con el servidor');
      }
    });
  }

  onClose() {
    this.dialogRef.close();
  }
}
