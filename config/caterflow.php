<?php

declare(strict_types=1);

return [

    /*
    |--------------------------------------------------------------------------
    | Buyer / Caternet portal URL
    |--------------------------------------------------------------------------
    |
    | Base URL of the application where buyer users sign in (used in invitation
    | emails). Should match the deployed buyer app, e.g. https://app.example.com
    |
    */

    'buyer_app_url' => rtrim((string) (env('BUYER_APP_URL') ?: env('APP_URL', 'http://localhost')), '/'),
    'supplier_app_url' => rtrim((string) (env('SUPPLIER_APP_URL') ?: env('APP_URL', 'http://localhost')), '/'),

    /*
    |--------------------------------------------------------------------------
    | Privacy policy URL
    |--------------------------------------------------------------------------
    |
    | Shown as a link in organisation invitation emails.
    |
    */

    'privacy_policy_url' => (string) (env('PRIVACY_POLICY_URL') ?: rtrim((string) env('APP_URL', 'http://localhost'), '/').'/privacy-policy'),

];
