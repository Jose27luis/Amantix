<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Partners\TorresServicesClient;
use Illuminate\Http\JsonResponse;

class PartnerServicesController extends Controller
{
    public function torres(TorresServicesClient $cliente): JsonResponse
    {
        return response()
            ->json(['data' => $cliente->servicios()])
            ->header('Cache-Control', 'public, max-age=600');
    }
}
