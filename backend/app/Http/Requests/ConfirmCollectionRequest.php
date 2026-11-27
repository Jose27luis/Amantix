<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\PaymentMethod;
use App\Models\BillingInvoice;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ConfirmCollectionRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'monto' => ['required', 'numeric', 'min:0.01', 'max:999999'],
            'metodo' => ['required', Rule::enum(PaymentMethod::class)],
            'numero_operacion' => ['nullable', 'string', 'max:60'],
            'fecha_pago' => ['required', 'date', 'before_or_equal:today'],
            'reportado_nombre' => ['nullable', 'string', 'max:120'],
            'comprobante_numero' => ['nullable', 'string', 'regex:'.BillingInvoice::FORMATO_NUMERO],
        ];
    }

    public function attributes(): array
    {
        return [
            'metodo' => 'medio de pago',
            'numero_operacion' => 'número de operación',
            'fecha_pago' => 'fecha de pago',
            'comprobante_numero' => 'número del comprobante',
        ];
    }
}
