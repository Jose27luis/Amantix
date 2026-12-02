<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Schedule;

Schedule::command('sanctum:prune-expired --hours=24')->daily();
Schedule::command('amantix:close-resolved-tickets')->hourly();
Schedule::command('amantix:generate-receivables')->dailyAt('06:00');
Schedule::command('amantix:sync-torres-news')->everyFifteenMinutes()->withoutOverlapping();
Schedule::command('amantix:sync-torres-news --completa')->dailyAt('03:30')->withoutOverlapping();
