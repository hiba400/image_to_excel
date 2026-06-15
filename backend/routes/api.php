<?php

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ConversionController;

/*
|--------------------------------------------------------------------------
| Authentication routes
|--------------------------------------------------------------------------
*/

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);
Route::post('/logout', [AuthController::class, 'logout']);
Route::get('/user', [AuthController::class, 'user']);

/*
|--------------------------------------------------------------------------
| Conversion routes
|--------------------------------------------------------------------------
| Ici on n'utilise plus auth:sanctum car l'authentification a été adaptée
| avec un api_token stocké directement dans MongoDB.
|--------------------------------------------------------------------------
*/

Route::get('/conversions', [ConversionController::class, 'index']);
Route::post('/conversions', [ConversionController::class, 'store']);
Route::get('/conversions/{id}', [ConversionController::class, 'show']);
Route::delete('/conversions/{id}', [ConversionController::class, 'destroy']);
Route::get('/conversions/{id}/download', [ConversionController::class, 'download'])
    ->name('api.conversions.download.public');

/*
|--------------------------------------------------------------------------
| Debug routes
|--------------------------------------------------------------------------
*/

Route::get('/debug/test-excel', function () {
    Log::info("DEBUG: Testing Excel generation");

    $sampleData = [
        ['Name', 'Age', 'City'],
        ['John Doe', '25', 'New York'],
        ['Jane Smith', '30', 'Los Angeles'],
        ['Bob Johnson', '35', 'Chicago']
    ];

    $excelService = new \App\Services\ExcelService();
    $result = $excelService->createExcel($sampleData);

    if ($result) {
        $fullPath = storage_path('app/public/' . $result);
        $fileExists = file_exists($fullPath);
        $fileSize = $fileExists ? filesize($fullPath) : 0;

        return response()->json([
            'success' => true,
            'excel_path' => $result,
            'full_path' => $fullPath,
            'file_exists' => $fileExists,
            'file_size' => $fileSize,
            'download_url' => asset('storage/' . $result)
        ]);
    }

    return response()->json([
        'success' => false,
        'message' => 'Excel generation failed'
    ]);
});

Route::get('/debug/conversion/{id}', function ($id) {
    $conversion = \App\Models\Conversion::find($id);

    if (!$conversion) {
        return response()->json(['error' => 'Conversion not found'], 404);
    }

    return response()->json([
        'id' => $conversion->id,
        'status' => $conversion->status,
        'original_filename' => $conversion->original_filename,
        'image_path' => $conversion->image_path,
        'excel_path' => $conversion->excel_path,
        'error_message' => $conversion->error_message,
        'extracted_data_length' => strlen($conversion->extracted_data ?? ''),
        'extracted_data_preview' => substr($conversion->extracted_data ?? '', 0, 200),
        'created_at' => $conversion->created_at,
        'updated_at' => $conversion->updated_at,
    ]);
});

Route::get('/debug/download-excel/{id}', function ($id) {
    $conversion = \App\Models\Conversion::find($id);

    if (!$conversion || !$conversion->excel_path) {
        return response()->json(['error' => 'Excel file not found'], 404);
    }

    $filePath = storage_path('app/public/' . $conversion->excel_path);

    if (!file_exists($filePath)) {
        return response()->json(['error' => 'Excel file does not exist on disk'], 404);
    }

    return response()->download(
        $filePath,
        ($conversion->original_filename ?? 'converted') . '.xlsx'
    );
});