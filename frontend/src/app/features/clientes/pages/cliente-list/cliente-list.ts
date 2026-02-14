import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { ClienteService } from '../../services/cliente.service';
import { Cliente } from '../../models/cliente.model';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { ClienteDetail } from '../cliente-detail/cliente-detail';

@Component({
  selector: 'app-cliente-list',
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDialogModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './cliente-list.html',
  styleUrl: './cliente-list.css'
})

export class ClienteList {
  private clienteService = inject(ClienteService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  clientes = signal<Cliente[]>([]);
  error = signal<string | null>(null);
  expandedElement = signal<Cliente | null>(null);
  searchTerm = signal<string>('');

  pageSize = signal<number>(10);
  pageIndex = signal<number>(0);
  pageSizeOptions = [5, 10, 25, 50];

  displayedColumns: string[] = ['expand', 'id', 'nombres', 'apellidos', 'dni', 'telefono', 'email', 'estado', 'acciones'];
  mascotasColumns: string[] = ['nombre', 'especie', 'raza', 'edad', 'peso', 'sexo', 'estado'];

  ngOnInit(): void {
    this.getClientes();
  }

  onPageChange(event: any): void {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
    this.expandedElement.set(null);
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.pageIndex.set(0);
    this.expandedElement.set(null);
  }

  limpiarBusqueda() {
    this.searchTerm.set('');
    this.pageIndex.set(0);
    this.expandedElement.set(null);
  }

  getClientes(): void {
    this.error.set(null);

    this.clienteService.obtenerClientes().subscribe({
      next: (response) => {
        if (response.success) {
          this.clientes.set(response.data);
        } else {
          this.error.set(response.message || 'Error al cargar los clientes');
        }
      },
      error: (err) => {
        this.error.set('Error al conectar con el servidor');
        console.error('Error:', err);
      }
    });
  }

  toggleRow(element: Cliente) {
    this.expandedElement.set(this.expandedElement() === element ? null : element);
  }

  navigateToForm(){
    this.router.navigate(['/clientes/nuevo']);
  }

  verCliente(cliente: Cliente) {
    this.dialog.open(ClienteDetail, {
      width: '90vw',
      maxWidth: '1000px',
      maxHeight: '90vh',
      data: { clienteId: cliente.id },
      panelClass: 'custom-dialog-container'
    });
  }

  editarCliente(cliente: Cliente) {
    this.router.navigate(['/clientes/editar', cliente.id]);
  }

  eliminarCliente(cliente: Cliente) {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: 'Confirmar Eliminación',
        message: `¿Está seguro de que desea eliminar al cliente ${cliente.nombres} ${cliente.apellidos}? Esta acción no se puede deshacer.`,
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        type: 'danger'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.clienteService.eliminarCliente(cliente.id).subscribe({
          next: (response) => {
            if (response.success) {
              this.snackBar.open('Cliente eliminado exitosamente', 'Cerrar', {
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.getClientes();
            } else {
              this.snackBar.open(response.message || 'Error al eliminar el cliente', 'Cerrar', {
                duration: 4000,
                panelClass: ['error-snackbar']
              });
            }
          },
          error: (err) => {
            this.snackBar.open('Error al eliminar el cliente', 'Cerrar', {
              duration: 4000,
              panelClass: ['error-snackbar']
            });
          }
        });
      }
    });
  }

  filtrarClientes = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) {
      return this.clientes();
    }
    return this.clientes().filter(cliente => {
      const nombreCompleto = `${cliente.nombres} ${cliente.apellidos}`.toLowerCase();
      const dni = cliente.dni.toLowerCase();
      return nombreCompleto.includes(term) || dni.includes(term);
    });
  });

  paginacionClientes = computed(() => {
    const startIndex = this.pageIndex() * this.pageSize();
    const endIndex = startIndex + this.pageSize();
    return this.filtrarClientes().slice(startIndex, endIndex);
  });
}
