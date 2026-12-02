<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'pro8' => [
        'url' => env('PRO8_URL', 'https://amantix.factix.cloud'),
        'token' => env('PRO8_TOKEN'),
        'serie_factura' => env('PRO8_SERIE_FACTURA', 'F001'),
        'serie_boleta' => env('PRO8_SERIE_BOLETA', 'B001'),
    ],

    'torres' => [
        'url' => env('TORRES_URL', 'https://torresasociados.pe/api/v1'),
        'token' => env('TORRES_TOKEN_EXPORTACION'),
    ],

    'cobranza' => [
        'dias_anticipacion' => (int) env('COBRANZA_DIAS_ANTICIPACION', 3),
    ],

];
