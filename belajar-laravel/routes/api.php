<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProdukController;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

Route::get('/halo', fn() => response()->json(['pesan' => 'Halo dari Laravel API!']));

// ---- letakkan INI DI ATAS apiResource ----
Route::prefix('produk')->group(function () {
    Route::get('export',   [ProdukController::class, 'exportCsv']);
    Route::get('template', [ProdukController::class, 'templateCsv']);
    Route::post('import',  [ProdukController::class, 'importCsv']);
    Route::get('kategori', [ProdukController::class, 'categories']); 
});
// -------------------------------------------

// CRUD resource
Route::apiResource('produk', ProdukController::class);
