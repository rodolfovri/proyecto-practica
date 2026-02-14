<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\LoginRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\ApiResponseTrait;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    use ApiResponseTrait;

    public function register(RegisterRequest $request)
    {
        try {

            DB::beginTransaction();

            $user = User::create([
                'nombre' => $request->nombre,
                'email' => $request->email,
                'password' => Hash::make($request->password),
            ]);

            DB::commit();

            return $this->successResponse($user, 'Usuario registrado correctamente', 201);

        } catch (\Exception $e) {
            DB::rollBack();

            return $this->errorResponse('Error al registrar el usuario: ' . $e->getMessage(), 500, $e->getMessage());
        }
    }

    public function login(LoginRequest $request)
    {
        try {

            $credentials = $request->only('email', 'password');

            if (!$token = auth('api')->attempt($credentials)) {
                return $this->errorResponse('Credenciales incorrectas', 401);
            }

            $user = auth('api')->user();

            return $this->successResponse([
                'user' => $user,
                'token' => $token,
                'token_type' => 'bearer',
                'expires_in' => auth('api')->factory()->getTTL() * 60
            ], 'Inicio de sesión exitoso', 200);

        } catch (\Exception $e) {
            return $this->errorResponse('Error al iniciar sesión: ' . $e->getMessage(), 500, $e->getMessage());
        }
    }

    public function logout()
    {
        try {
            auth('api')->logout();

            return $this->successResponse(null, 'Cierre de sesión exitoso', 200);

        } catch (\Exception $e) {
            return $this->errorResponse('Error al cerrar sesión: ' . $e->getMessage(), 500, $e->getMessage());
        }
    }

    public function refresh()
    {
        try {
            $token = auth('api')->refresh();

            return $this->successResponse([
                'token' => $token,
                'token_type' => 'bearer',
                'expires_in' => auth('api')->factory()->getTTL() * 60
            ], 'Token renovado correctamente', 200);

        } catch (\Exception $e) {
            return $this->errorResponse('Error al renovar el token: ' . $e->getMessage(), 500, $e->getMessage());
        }
    }

    public function me()
    {
        try {
            $user = auth('api')->user();

            if (!$user) {
                return $this->errorResponse('Usuario no autenticado', 401);
            }

            return $this->successResponse($user, 'Usuario obtenido correctamente', 200);

        } catch (\Exception $e) {
            return $this->errorResponse('Error al obtener el usuario: ' . $e->getMessage(), 500, $e->getMessage());
        }
    }
}
