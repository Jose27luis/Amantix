<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\BillingInvoice;
use Illuminate\Foundation\Http\FormRequest;

class AcceptPaymentRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'monto' => ['nullable', 'numeric', 'min:0.01', 'max:999999'],
            'numero_operacion' => ['nullable', 'string', 'max:60'],
            'comprobante_numero' => ['nullable', 'string', 'regex:'.BillingInvoice::FORMATO_NUMERO],
        ];
    }

    public function attributes(): array
    {
        return [
            'numero_operacion' => 'número de operación',
            'comprobante_numero' => 'número del comprobante',
        ];
    }
}
