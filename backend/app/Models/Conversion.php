<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Conversion extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'conversions';

    protected $fillable = [
        'user_id',
        'original_filename',
        'image_path',
        'excel_path',
        'status',
        'extracted_data',
        'error_message',
        'template_id'
    ];

    protected $casts = [
        'template_id' => 'integer',
    ];

    public function getImageUrlAttribute()
    {
        return asset('storage/' . $this->image_path);
    }

    public function getExcelUrlAttribute()
    {
        return $this->excel_path ? asset('storage/' . $this->excel_path) : null;
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}