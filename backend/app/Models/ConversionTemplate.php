<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class ConversionTemplate extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'conversion_templates';

    protected $fillable = [
        'user_id',
        'name',
        'columns',
        'description',
        'is_default'
    ];

    protected $casts = [
        'columns' => 'array',
        'is_default' => 'boolean'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function conversions()
    {
        return $this->hasMany(Conversion::class, 'template_id');
    }

    public function getColumnNames()
    {
        return array_column($this->columns ?? [], 'name');
    }
}