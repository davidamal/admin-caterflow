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

    /*
    | FatSecret Platform API (OAuth 2.0 client credentials)
    | https://platform.fatsecret.com/docs/guides/authentication/oauth2
    */
    'fatsecret' => [
        'client_id' => env('FATSECRET_CLIENT_ID'),
        'client_secret' => env('FATSECRET_CLIENT_SECRET'),
        'token_url' => env('FATSECRET_TOKEN_URL', 'https://oauth.fatsecret.com/connect/token'),
        'api_base' => env('FATSECRET_API_BASE', 'https://platform.fatsecret.com/rest'),
        'scope' => env('FATSECRET_SCOPE', 'basic'),
        'timeout' => (int) env('FATSECRET_TIMEOUT', 25),
        /** Cache access token slightly less than typical 24h expiry */
        'token_cache_seconds' => (int) env('FATSECRET_TOKEN_CACHE_SECONDS', 82800),
        /**
         * When true, search/details use local samples (FatSecret IP whitelist pending).
         * Set FATSECRET_MOCK=false after your server IP is allowed on the platform.
         */
        'mock' => env('FATSECRET_MOCK', true),
        /**
         * When mock is false and the live API returns an error body (e.g. invalid IP), fall back to mock data.
         * Use for local development until FatSecret whitelists your outbound IP.
         */
        'fallback_mock' => env('FATSECRET_FALLBACK_MOCK', false),
        /** ISO region code for foods.search (e.g. GB, US). @see localization docs */
        'region' => env('FATSECRET_REGION', 'GB'),
        /** Optional; ignored unless region is set. */
        'language' => env('FATSECRET_LANGUAGE', 'en'),
    ],

];
