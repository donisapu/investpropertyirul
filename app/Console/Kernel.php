<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void
    {
        // profit:distribute is not scheduled: admins decide when profit goes out (client, 2026-10-02).
        // Xendit Transactions mirror (XW-08); webhooks keep it fresher in between.
        $schedule->command('xendit:sync-transactions')->everyTenMinutes()->withoutOverlapping(15);
        $schedule->command('sales:expire-bookings')->everyFiveMinutes()->withoutOverlapping();
        $schedule->command('auctions:tick')->everyMinute()->withoutOverlapping(5);
        // Safety net for uploads whose WebP copies were not made at upload time (see GenerateImageVariants).
        $schedule->command('media:variants')->hourly()->withoutOverlapping(60);
    }

    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__ . '/Commands');

        require base_path('routes/console.php');
    }
}
