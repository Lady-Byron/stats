<?php

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Schema\Builder;

return [
    'up' => function (Builder $schema) {
        $connection = $schema->getConnection();

        // Remove duplicate rows before adding the constraint, keeping the row with the lowest id
        $connection->statement('
            DELETE us1 FROM user_stats us1
            INNER JOIN user_stats us2
            WHERE us1.user_id = us2.user_id
              AND us1.base_stat_id = us2.base_stat_id
              AND us1.id > us2.id
        ');

        $schema->table('user_stats', function (Blueprint $table) {
            $table->unique(['user_id', 'base_stat_id']);
        });
    },
    'down' => function (Builder $schema) {
        $schema->table('user_stats', function (Blueprint $table) {
            $table->dropUnique(['user_id', 'base_stat_id']);
        });
    }
];
