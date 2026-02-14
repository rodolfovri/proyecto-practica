<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateClienteRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $clienteId = $this->route('id'); // Obtener el ID del cliente desde la ruta

        return [
            'nombres' => 'required|string|max:255',
            'apellidos' => 'required|string|max:255',
            'dni' => 'required|string|unique:cliente,dni,' . $clienteId,
            'telefono' => 'nullable|string|max:20',
            'email' => 'required|string|email|max:255|unique:cliente,email,' . $clienteId,
            'direccion' => 'nullable|string|max:255',
            'estado' => 'required|in:activo,inactivo',

            'mascotas' => 'nullable|array',
            'mascotas.*.id' => 'nullable|exists:mascota,id',
            'mascotas.*.nombre' => 'required|string|max:255',
            'mascotas.*.especie' => 'required|string|max:255',
            'mascotas.*.raza' => 'nullable|string|max:255',
            'mascotas.*.edad' => 'nullable|integer|min:0',
            'mascotas.*.peso' => 'nullable|numeric|min:0',
            'mascotas.*.sexo' => 'required|in:macho,hembra',
            'mascotas.*.estado' => 'required|in:activo,inactivo',
        ];
    }

    public function messages(): array
    {
        return [
            'nombres.required' => 'El campo nombres es obligatorio.',
            'apellidos.required' => 'El campo apellidos es obligatorio.',
            'dni.required' => 'El campo DNI es obligatorio.',
            'dni.unique' => 'El DNI ya está registrado.',
            'email.required' => 'El campo email es obligatorio.',
            'email.email' => 'El campo email debe ser una dirección de correo válida.',
            'email.unique' => 'El email ya está registrado.',
            'estado.required' => 'El campo estado es obligatorio.',
            'estado.in' => 'El campo estado debe ser "activo" o "inactivo".',

            'mascotas.*.id.exists' => 'La mascota seleccionada no existe.',
            'mascotas.*.nombre.required' => 'El nombre de la mascota es obligatorio.',
            'mascotas.*.especie.required' => 'La especie de la mascota es obligatoria.',
            'mascotas.*.sexo.required' => 'El sexo de la mascota es obligatorio.',
            'mascotas.*.sexo.in' => 'El sexo de la mascota debe ser "macho" o "hembra".',
            'mascotas.*.estado.required' => 'El estado de la mascota es obligatorio.',
            'mascotas.*.estado.in' => 'El estado de la mascota debe ser "activo" o "inactivo".',
        ];
    }
}
