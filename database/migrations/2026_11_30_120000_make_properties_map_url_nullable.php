<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * The map is optional (the admin form and public pages handle a missing one), but the column was
 * NOT NULL, so saving a property without a map link failed with a raw SQL error.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->text('map_url')->nullable()->change();
        });
    }

    public function down(): void
    {
        // Leave the column nullable: restoring NOT NULL would fail on rows saved without a map.
    }
};
