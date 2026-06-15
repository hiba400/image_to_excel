<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessConversion;
use App\Models\Conversion;
use App\Models\User;
use App\Services\TableDetectionOcrService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Log;

class ConversionController extends Controller
{
    private function getUserFromToken(Request $request)
    {
        $token = $request->bearerToken();

        if (!$token) {
            return null;
        }

        return User::where('api_token', $token)->first();
    }

    public function store(Request $request)
    {
        Log::info("TABLE CONVERSION: New request received");

        $user = $this->getUserFromToken($request);

        if (!$user) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 401);
        }

        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:10240'
        ]);

        $image = $request->file('image');
        $filename = Str::uuid() . '.' . $image->getClientOriginalExtension();
        $path = $image->storeAs('conversions/images', $filename, 'public');

        Log::info("Image stored at: " . $path);

        $tableOcrService = new TableDetectionOcrService();
        $ocrResult = $tableOcrService->extractTableFromImage($path);

        if (!$ocrResult['success']) {
            Log::error("Table OCR failed: " . $ocrResult['error']);

            return response()->json([
                'message' => 'Table extraction failed: ' . $ocrResult['error']
            ], 400);
        }

        $tableData = $ocrResult['table_data'];
        $rawText = $ocrResult['raw_text'];

        $conversion = Conversion::create([
            'user_id' => (string) $user->_id,
            'original_filename' => $image->getClientOriginalName(),
            'image_path' => $path,
            'status' => 'pending',
            'extracted_data' => json_encode(['ocr_text' => $rawText]),
            'error_message' => null,
        ]);

        Log::info("Conversion record created with ID: " . $conversion->_id);

        Bus::dispatch(new ProcessConversion((string) $conversion->_id, $tableData, $rawText));

        return response()->json([
            'id' => (string) $conversion->_id,
            'status' => $conversion->status,
            'table_preview' => array_slice($tableData, 0, 3),
            'total_rows' => count($tableData),
            'total_columns' => count($tableData) > 0 ? count($tableData[0]) : 0,
            'message' => 'Table extracted successfully. Excel generation in progress.',
            'debug_info' => [
                'ocr_text_length' => strlen($rawText),
                'ocr_preview' => substr($rawText, 0, 100) . '...'
            ]
        ], 201);
    }

    public function show(Request $request, $id)
    {
        $user = $this->getUserFromToken($request);

        if (!$user) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 401);
        }

        $conversion = Conversion::where('_id', $id)
            ->where('user_id', (string) $user->_id)
            ->first();

        if (!$conversion) {
            return response()->json([
                'message' => 'Conversion not found'
            ], 404);
        }

        if ($conversion->status === 'pending' || $conversion->status === 'processing') {
            return response()->json([
                'success' => false,
                'message' => 'Conversion is still processing.',
                'status' => $conversion->status,
                'id' => (string) $conversion->_id
            ], 202);
        }

        if ($conversion->status === 'failed') {
            return response()->json([
                'success' => false,
                'message' => 'Conversion failed: ' . ($conversion->error_message ?? 'Unknown error'),
                'status' => $conversion->status,
                'id' => (string) $conversion->_id
            ], 422);
        }

        if (!$conversion->excel_path) {
            return response()->json([
                'success' => false,
                'message' => 'Excel file not yet available',
                'status' => $conversion->status,
                'id' => (string) $conversion->_id
            ], 404);
        }

        $filePath = storage_path('app/public/' . $conversion->excel_path);

        if (!file_exists($filePath)) {
            return response()->json([
                'success' => false,
                'message' => 'Excel file not found on server',
                'status' => $conversion->status,
                'id' => (string) $conversion->_id
            ], 404);
        }

        $downloadName = $this->generateDownloadFilename($conversion->original_filename ?? 'converted_table');
        $fileSize = filesize($filePath);

        return response()->json([
            'success' => true,
            'message' => 'Excel file generated successfully.',
            'data' => [
                'id' => (string) $conversion->_id,
                'status' => $conversion->status,
                'original_filename' => $conversion->original_filename,
                'download_filename' => $downloadName,
                'file_size' => $fileSize,
                'file_size_formatted' => $this->formatFileSize($fileSize),
                'created_at' => $conversion->created_at,
                'updated_at' => $conversion->updated_at,
                'download_url' => url('storage/' . $conversion->excel_path),
                'api_download_url' => url('api/conversions/' . $id . '/download')
            ]
        ]);
    }

    public function download(Request $request, $id)
    {
        $user = $this->getUserFromToken($request);

        if (!$user) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 401);
        }

        $conversion = Conversion::where('_id', $id)
            ->where('user_id', (string) $user->_id)
            ->first();

        if (!$conversion || !$conversion->excel_path) {
            return response()->json([
                'message' => 'Excel file not found'
            ], 404);
        }

        $filePath = storage_path('app/public/' . $conversion->excel_path);

        if (!file_exists($filePath)) {
            return response()->json([
                'message' => 'Excel file does not exist on disk'
            ], 404);
        }

        $downloadName = $this->generateDownloadFilename($conversion->original_filename ?? 'converted_table');

        return response()->download($filePath, $downloadName, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    public function index(Request $request)
    {
        $user = $this->getUserFromToken($request);

        if (!$user) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 401);
        }

        $conversions = Conversion::where('user_id', (string) $user->_id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'conversions' => $conversions
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $user = $this->getUserFromToken($request);

        if (!$user) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 401);
        }

        $conversion = Conversion::where('_id', $id)
            ->where('user_id', (string) $user->_id)
            ->first();

        if (!$conversion) {
            return response()->json([
                'message' => 'Conversion not found'
            ], 404);
        }

        if ($conversion->image_path && Storage::disk('public')->exists($conversion->image_path)) {
            Storage::disk('public')->delete($conversion->image_path);
        }

        if ($conversion->excel_path && Storage::disk('public')->exists($conversion->excel_path)) {
            Storage::disk('public')->delete($conversion->excel_path);
        }

        $conversion->delete();

        return response()->json([
            'message' => 'Conversion deleted successfully'
        ]);
    }

    private function formatFileSize($fileSize)
    {
        if ($fileSize >= 1024 * 1024) {
            return round($fileSize / (1024 * 1024), 2) . ' MB';
        }

        if ($fileSize >= 1024) {
            return round($fileSize / 1024, 2) . ' KB';
        }

        return $fileSize . ' bytes';
    }

    private function generateDownloadFilename($originalName)
    {
        $nameWithoutExt = pathinfo($originalName, PATHINFO_FILENAME);
        $cleanName = preg_replace('/[^a-zA-Z0-9_-]/', '_', $nameWithoutExt);

        if (empty($cleanName)) {
            $cleanName = 'converted_table';
        }

        return $cleanName . '_' . date('Y-m-d_H-i-s') . '.xlsx';
    }
}