<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cliente;
use Illuminate\Http\Request;
use App\Http\Requests\StoreClienteRequest;
use App\Http\Requests\UpdateClienteRequest;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use App\ApiResponseTrait;

class ClienteController extends Controller
{

    use ApiResponseTrait;

    public function index()
    {
        // Lógica para listar clientes
        $clientes = Cliente::with('mascotas')->get();

        return $this->successResponse($clientes, 'Lista de clientes obtenida correctamente', 200);
    }

    public function store(StoreClienteRequest $request)
    {
        try {

            DB::beginTransaction();

            $cliente = Cliente::create($request->only([
                'nombres',
                'apellidos',
                'dni',
                'telefono',
                'email',
                'direccion',
                'estado'
            ]));

            if ($request->has('mascotas') && is_array($request->mascotas)) {
                foreach ($request->mascotas as $mascotaData) {
                    $cliente->mascotas()->create($mascotaData);
                }
            }

            DB::commit();

            $cliente->load('mascotas');

            return $this->successResponse($cliente, 'Cliente creado correctamente', 201);


        } catch (\Exception $e) {
            DB::rollBack();

            return $this->errorResponse('Error al crear el cliente: ' . $e->getMessage(), 500, $e->getMessage());
        }
    }

    public function show($id)
    {
        // Lógica para mostrar un cliente específico
        $cliente = Cliente::with('mascotas')->find($id);

        if (!$cliente) {
            return $this->errorResponse('Cliente no encontrado', 404);
        }

        return $this->successResponse($cliente, 'Cliente obtenido correctamente', 200);
    }

    public function update(UpdateClienteRequest $request, $id)
    {
        // Lógica para actualizar un cliente existente
        $cliente = Cliente::find($id);

        if (!$cliente) {
            return $this->errorResponse('Cliente no encontrado', 404);
        }

        try {

            DB::beginTransaction();

            $cliente->update($request->only([
                'nombres',
                'apellidos',
                'dni',
                'telefono',
                'email',
                'direccion',
                'estado'
            ]));

            if ($request->has('mascotas') && is_array($request->mascotas)) {
                $mascotasIds = [];

                foreach ($request->mascotas as $mascotaData) {
                    if (isset($mascotaData['id'])) {
                        // Actualizar mascota existente
                        $mascota = $cliente->mascotas()->find($mascotaData['id']);
                        if ($mascota) {
                            $mascota->update($mascotaData);
                            $mascotasIds[] = $mascota->id;
                        }
                    } else {
                        // Crear nueva mascota
                        $nuevaMascota = $cliente->mascotas()->create($mascotaData);
                        $mascotasIds[] = $nuevaMascota->id;
                    }
                }

                // Eliminar mascotas que no están en la solicitud
                $cliente->mascotas()->whereNotIn('id', $mascotasIds)->delete();
            }

            DB::commit();

            $cliente->load('mascotas');

            return $this->successResponse($cliente, 'Cliente actualizado correctamente', 200);

        } catch (\Exception $e) {
            DB::rollBack();

            return $this->errorResponse('Error al actualizar el cliente', 500, $e->getMessage());
        }
    }

    public function destroy($id)
    {
        DB::beginTransaction();

        try {
            $cliente = Cliente::findOrFail($id);

            $cliente->mascotas()->delete();

            $cliente->delete();

            DB::commit();

            return $this->successResponse(null, 'Cliente eliminado correctamente', 200);

        } catch (\Exception $e) {
            DB::rollBack();

            return $this->errorResponse('Error al eliminar el cliente', 500, $e->getMessage());
        }
    }
}
