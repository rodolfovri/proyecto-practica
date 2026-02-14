import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ClienteService } from '../../services/cliente.service';
import { Cliente } from '../../models/cliente.model';

@Component({
  selector: 'app-cliente-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatDividerModule,
    MatSnackBarModule
  ],
  templateUrl: './cliente-form.html',
  styleUrl: './cliente-form.css',
})
export class ClienteForm {
  private fb = inject(FormBuilder);
  private clienteService = inject(ClienteService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);

  clienteForm!: FormGroup;
  isEditMode = signal<boolean>(false);
  clienteId: number | null = null;

  estadoOptions = ['activo', 'inactivo'];
  especieOptions = ['Perro', 'Gato', 'Ave', 'Roedor', 'Reptil', 'Otro'];
  sexoOptions = ['macho', 'hembra'];

  ngOnInit() {
    this.initForm();
    this.verificarModoEdicion();
  }

  verificarModoEdicion(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.clienteId = +id;
      this.isEditMode.set(true);
      this.loadCliente(this.clienteId);
    } else {
      this.agregarMascota();
    }
  }

  loadCliente(id: number): void {
    this.clienteService.obtenerClientePorId(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadFormulario(response.data);
        } else {
          this.snackBar.open('Error al cargar el cliente', 'Cerrar', {
            duration: 4000,
            panelClass: ['error-snackbar']
          });
          this.router.navigate(['/clientes']);
        }
      },
      error: (err) => {
        this.snackBar.open('Error al cargar el cliente', 'Cerrar', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
        this.router.navigate(['/clientes']);
      }
    });
  }

  loadFormulario(cliente: Cliente): void {
    this.clienteForm.patchValue({
      nombres: cliente.nombres,
      apellidos: cliente.apellidos,
      dni: cliente.dni,
      telefono: cliente.telefono,
      email: cliente.email,
      direccion: cliente.direccion,
      estado: cliente.estado
    });

    this.mascotas.clear();

    if (cliente.mascotas && cliente.mascotas.length > 0) {
      cliente.mascotas.forEach(mascota => {
        const mascotaGroup = this.fb.group({
          nombre: [mascota.nombre, [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
          especie: [mascota.especie, Validators.required],
          raza: [mascota.raza, [Validators.minLength(2), Validators.maxLength(50)]],
          edad: [mascota.edad, [Validators.min(0), Validators.max(30)]],
          peso: [mascota.peso, [Validators.min(0.1), Validators.max(200)]],
          sexo: [mascota.sexo, Validators.required],
          estado: [mascota.estado, Validators.required]
        });
        this.mascotas.push(mascotaGroup);
      });
    } else {
      this.agregarMascota();
    }
  }

  initForm() {
    this.clienteForm = this.fb.group({
      nombres: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      apellidos: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      dni: ['', [Validators.required, Validators.pattern('^[0-9]{8}$')]],
      telefono: ['', [Validators.pattern('^[0-9]{9}$')]],
      email: ['', [Validators.required, Validators.email]],
      direccion: ['', [Validators.minLength(5), Validators.maxLength(200)]],
      estado: ['activo', Validators.required],
      mascotas: this.fb.array([], Validators.required)
    });
  }

  get mascotas(): FormArray {
    return this.clienteForm.get('mascotas') as FormArray;
  }

  createMascotaFormGroup(): FormGroup {
    return this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      especie: ['', Validators.required],
      raza: ['', [Validators.minLength(2), Validators.maxLength(50)]],
      edad: [null, [Validators.min(0), Validators.max(30)]],
      peso: [null, [Validators.min(0.1), Validators.max(200)]],
      sexo: ['', Validators.required],
      estado: ['activo', Validators.required]
    });
  }

  agregarMascota(): void {
    this.mascotas.push(this.createMascotaFormGroup());
  }

  removerMascota(index: number): void {
    if (this.mascotas.length > 1) {
      this.mascotas.removeAt(index);
    } else {
      this.snackBar.open('Debe haber al menos una mascota', 'Cerrar', { duration: 3000 });
    }
  }

  getErrorMessage(controlName: string): string {
    const control = this.clienteForm.get(controlName);
    if (!control) return '';

    if (control.hasError('required')) {
      return 'Este campo es obligatorio';
    }
    if (control.hasError('email')) {
      return 'Email no válido';
    }
    if (control.hasError('minlength')) {
      return `Mínimo ${control.errors?.['minlength'].requiredLength} caracteres`;
    }
    if (control.hasError('maxlength')) {
      return `Máximo ${control.errors?.['maxlength'].requiredLength} caracteres`;
    }
    if (control.hasError('pattern')) {
      if (controlName === 'dni') return 'DNI debe tener 8 dígitos';
      if (controlName === 'telefono') return 'Teléfono debe tener 9 dígitos';
    }
    if (control.hasError('min')) {
      return `Valor mínimo: ${control.errors?.['min'].min}`;
    }
    if (control.hasError('max')) {
      return `Valor máximo: ${control.errors?.['max'].max}`;
    }
    return '';
  }

  getMascotaErrorMessage(index: number, controlName: string): string {
    const control = this.mascotas.at(index).get(controlName);
    if (!control) return '';

    if (control.hasError('required')) {
      return 'Obligatorio';
    }
    if (control.hasError('minlength')) {
      return `Min ${control.errors?.['minlength'].requiredLength} chars`;
    }
    if (control.hasError('min')) {
      return `Min: ${control.errors?.['min'].min}`;
    }
    if (control.hasError('max')) {
      return `Max: ${control.errors?.['max'].max}`;
    }
    return '';
  }

  guardar() {
    if (this.clienteForm.invalid) {
      this.clienteForm.markAllAsTouched();
      this.mascotas.controls.forEach(control => control.markAllAsTouched());
      this.snackBar.open('Por favor, corrija los errores en el formulario', 'Cerrar', {
        duration: 4000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const clienteData = this.clienteForm.value;

    const request = this.isEditMode() && this.clienteId
      ? this.clienteService.actualizarCliente(this.clienteId, clienteData)
      : this.clienteService.crearCliente(clienteData);

    const successMessage = this.isEditMode() ? 'Cliente actualizado exitosamente' : 'Cliente creado exitosamente';
    const errorMessage = this.isEditMode() ? 'Error al actualizar el cliente' : 'Error al crear el cliente';

    request.subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open(successMessage, 'Cerrar', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.router.navigate(['/clientes']);
        } else {
          this.handleApiError(response.message || errorMessage, response.errors);
        }
      },
      error: (err) => {
        const errorMessage = err.error?.message || 'Ocurrió un error al procesar la solicitud';

        this.snackBar.open(errorMessage, 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  private handleApiError(message: string, errors?: any): void {
    let errorMessage = message;

    if (errors) {
      const errorMessages = Object.keys(errors)
        .map(key => `${key}: ${errors[key].join(', ')}`)
        .join(' | ');
      errorMessage += ` - ${errorMessages}`;
    }

    this.snackBar.open(errorMessage, 'Cerrar', {
      duration: 6000,
      panelClass: ['error-snackbar']
    });
  }

  onCancel() {
    this.router.navigate(['/clientes']);
  }
}
