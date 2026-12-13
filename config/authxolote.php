<?php

return [
    /*
    |--------------------------------------------------------------------------
    | URL Configuration
    |--------------------------------------------------------------------------
    |
    | This option defines the URL for the Authxolote API.
    | You can set it in the environment file using the variable AUTHXOLOTE_URL.
    | If not set, it defaults to 'https://api.ejemplo.com'.
    |
    */
    'url' => env('AUTHXOLOTE_URL', 'https://api.ejemplo.com'),

    /*
     |--------------------------------------------------------------------------
     | Authentication Token
     |--------------------------------------------------------------------------
     |
     | This option defines the token used to authenticate requests to the
     | Authxolote API. Set it in the environment file using the variable
     | AUTHXOLOTE_TOKEN. Leave it blank to disable token-based authentication.
     |
     */
    'token' => env('AUTHXOLOTE_TOKEN', ''),

    /*
    |--------------------------------------------------------------------------
    | Caching
    |--------------------------------------------------------------------------
    |
    | This option controls whether caching is enabled for the application.
    | When enabled, responses and data can be cached to improve performance
    | Set to true to enable caching or false to disable it.
    |
    */
    'cache' => env('AUTHXOLOTE_CACHE', true),

    /*
    |--------------------------------------------------------------------------
    | Debug Mode
    |--------------------------------------------------------------------------
    |
    | This option controls whether debug mode is enabled.
    | When enabled, logs will be printed for debugging purposes.
    | Set to true to enable debug logging or false to disable it.
    |
    */
    'debug' => env('AUTHXOLOTE_DEBUG', false),

    /*
    |--------------------------------------------------------------------------
    | Sync User with Database
    |--------------------------------------------------------------------------
    |
    | This option controls whether the user should be looked up in the local
    | database or if the data from the Authxolote API should be used directly.
    | Set to true to search in the database, false to use API data.
    |
    */
    'sync_user' => env('AUTHXOLOTE_SYNC_USER', false),

    /*
    |--------------------------------------------------------------------------
    | Menu Configuration
    |--------------------------------------------------------------------------
    |
    | This option defines the unified SALAMANDR menu to be synced with the
    | Authxolote API. Use `php artisan authxolote:menu` to sync it. Add
    | `--force` to delete it and recreate it from this file (loses roles
    | and manual changes).
    |
    | Menu item slugs are the array keys, and Authxolote enforces GLOBAL
    | uniqueness across every menu, so each key is namespaced with the
    | `salamandr-` prefix (mirrors the `rewards-` prefix on axolote-rewards).
    | `path`/`name`/`icon`/`roles` keep their original values.
    |
    */
    'menu' => [
        'name' => 'salamandr',
        'size' => 'sm',
        'application' => [
            'name' => 'Salamandr',
            'slug' => 'salamandr',
            'description' => 'Salamandr',
        ],
        'menu_items' => [
            'salamandr-home' => [
                'type' => 'link',
                'path' => '/',
                'icon' => 'House',
                'roles' => ['root', 'admin'],
            ],
            'salamandr-auth' => [
                'type' => 'section',
                'icon' => 'Shield',
                'roles' => ['root', 'admin'],
                'menu_items' => [
                    'salamandr-auth-user-lists' => [
                        'path' => '/auth/user-lists',
                        'icon' => 'UserPlus',
                        'name' => 'user_lists',
                    ],
                    'salamandr-auth-users' => [
                        'path' => '/auth/users',
                        'icon' => 'Users',
                        'name' => 'users',
                    ],
                    'salamandr-auth-applications' => [
                        'path' => '/auth/applications',
                        'icon' => 'AppWindow',
                        'name' => 'applications',
                    ],
                    'salamandr-auth-develop' => [
                        'icon' => 'Code',
                        'name' => 'develop',
                        'roles' => ['root', 'admin'],
                        'menu_items' => [
                            'salamandr-auth-develop-personal-access-tokens' => [
                                'path' => '/auth/develop/personal-access-tokens',
                                'icon' => 'KeyRound',
                                'name' => 'personal_access_tokens',
                                'roles' => ['root', 'admin'],
                            ],
                        ],
                    ],
                    'salamandr-auth-catalogs' => [
                        'icon' => 'Database',
                        'name' => 'menu.catalogs',
                        'menu_items' => [
                            'salamandr-auth-catalogs-roles' => [
                                'path' => '/auth/catalogs/roles',
                                'name' => 'Roles',
                            ],
                            'salamandr-auth-catalogs-role-actions' => [
                                'path' => '/auth/catalogs/roles/actions',
                                'name' => 'Acciones',
                            ],
                        ],
                    ],
                    'salamandr-auth-menus' => [
                        'icon' => 'ListTree',
                        'name' => 'menu.menus',
                        'menu_items' => [
                            'salamandr-auth-menus-items' => [
                                'path' => '/auth/menus',
                                'name' => 'Menus',
                            ],
                        ],
                    ],
                ],
            ],
            'salamandr-messages' => [
                'type' => 'section',
                'icon' => 'MessageSquare',
                'roles' => ['root', 'admin'],
                'menu_items' => [
                    'salamandr-messages-config' => [
                        'icon' => 'Settings',
                        'name' => 'config',
                        'menu_items' => [
                            'salamandr-messages-config-drivers' => [
                                'path' => '/messages/config/drivers',
                                'icon' => 'Cpu',
                                'name' => 'drivers',
                            ],
                            'salamandr-messages-config-providers' => [
                                'path' => '/messages/config/providers',
                                'icon' => 'Server',
                                'name' => 'providers',
                            ],
                        ],
                    ],
                    'salamandr-messages-whatsapp' => [
                        'icon' => 'ScrollText',
                        'menu_items' => [
                            'salamandr-messages-whatsapp-templates' => [
                                'path' => '/messages/whatsapp-templates',
                                'icon' => 'MessageSquare',
                                'name' => 'whatsapp_templates',
                            ],
                            'salamandr-messages-whatsapp-chats' => [
                                'path' => '/messages/whatsapp/chats',
                                'icon' => 'MessagesSquare',
                                'name' => 'whatsapp_chats',
                            ],
                            'salamandr-messages-whatsapp-info' => [
                                'path' => '/messages/whatsapp-info',
                                'icon' => 'Info',
                                'name' => 'whatsapp_info',
                            ],
                            'salamandr-messages-whatsapp-webhook' => [
                                'path' => '/messages/whatsapp/webhook',
                                'icon' => 'Webhook',
                                'name' => 'webhook',
                            ],
                        ],
                    ],
                    'salamandr-messages-email' => [
                        'icon' => 'AtSign',
                        'menu_items' => [
                            'salamandr-messages-email-templates' => [
                                'path' => '/messages/emails',
                                'icon' => 'Mail',
                                'name' => 'email_templates',
                            ],
                            'salamandr-messages-email-sent' => [
                                'path' => '/messages/emails/sent',
                                'icon' => 'Send',
                                'name' => 'sent_emails',
                            ],
                        ],
                    ],
                    'salamandr-messages-push-notifications' => [
                        'icon' => 'MessageSquareWarning',
                        'menu_items' => [
                            'salamandr-messages-push-notifications-bell' => [
                                'path' => '/messages/push-notifications',
                                'icon' => 'Bell',
                                'name' => 'push_notifications',
                            ],
                        ],
                    ],
                    'salamandr-messages-sms' => [
                        'icon' => 'Smartphone',
                        'name' => 'sms',
                        'menu_items' => [
                            'salamandr-messages-sms-send' => [
                                'path' => '/messages/sms/send',
                                'icon' => 'Send',
                                'name' => 'sms_send',
                            ],
                            'salamandr-messages-sms-sent' => [
                                'path' => '/messages/sms/sent',
                                'icon' => 'List',
                                'name' => 'sms_sent',
                            ],
                            'salamandr-messages-sms-devices' => [
                                'path' => '/messages/sms/devices',
                                'icon' => 'Smartphone',
                                'name' => 'sms_devices',
                            ],
                        ],
                    ],
                    'salamandr-messages-campaigns' => [
                        'path' => '/messages/campaigns',
                        'icon' => 'Megaphone',
                        'name' => 'campaigns',
                    ],
                ],
            ],
        ],
    ],
];
