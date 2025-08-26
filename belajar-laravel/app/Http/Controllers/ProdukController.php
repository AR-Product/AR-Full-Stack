<?php

namespace App\Http\Controllers;

use App\Models\Produk;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProdukController extends Controller
{
    // LIST + search + filter + sort (default tetap terbaru/desc)
    public function index(Request $request)
    {
        $q        = trim((string) $request->query('q', ''));
        $kategori = trim((string) $request->query('kategori', ''));
        $sort     = strtolower($request->query('sort', 'desc')) === 'asc' ? 'asc' : 'desc';

        $like = DB::getDriverName() === 'pgsql' ? 'ilike' : 'like';

        $query = Produk::query();

        if ($q !== '') {
            $query->where(function ($w) use ($q, $like) {
                $w->where('nama', $like, "%{$q}%")
                  ->orWhere('deskripsi', $like, "%{$q}%")
                  ->orWhere('kategori', $like, "%{$q}%");
            });
        }

        if ($kategori !== '') {
            $query->where('kategori', $kategori);
        }

        return $query->orderBy('id', $sort)->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama'      => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'kategori'  => 'nullable|string|max:100',
            'harga'     => 'required|numeric',
        ]);

        $validated['harga'] = (float) $validated['harga'];
        $produk = Produk::create($validated);

        return response()->json($produk, 201);
    }

    public function show($id)
    {
        return Produk::findOrFail($id);
    }

    public function update(Request $request, $id)
    {
        $produk = Produk::findOrFail($id);

        $validated = $request->validate([
            'nama'      => 'sometimes|required|string|max:255',
            'deskripsi' => 'nullable|string',
            'kategori'  => 'nullable|string|max:100',
            'harga'     => 'sometimes|required|numeric',
        ]);

        if (array_key_exists('harga', $validated)) {
            $validated['harga'] = (float) $validated['harga'];
        }

        $produk->update($validated);

        return response()->json($produk, 200);
    }

    public function destroy($id)
    {
        $produk = Produk::findOrFail($id);
        $produk->delete();

        return response()->json(null, 204);
    }

    public function exportCsv(): StreamedResponse
    {
        $fileName = 'produk-' . now()->format('Ymd-His') . '.csv';
        $headers  = [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"$fileName\"",
            'Cache-Control'       => 'no-store, no-cache',
        ];

        $callback = function () {
            $out = fopen('php://output', 'w');
            fprintf($out, chr(0xEF).chr(0xBB).chr(0xBF)); // BOM UTF-8
            fputcsv($out, ['id', 'nama', 'deskripsi', 'kategori', 'harga']); // <-- tambah kategori

            Produk::select('id','nama','deskripsi','kategori','harga')
                ->orderBy('id')
                ->chunk(1000, function ($rows) use ($out) {
                    foreach ($rows as $r) {
                        fputcsv($out, [$r->id, $r->nama, $r->deskripsi, $r->kategori, $r->harga]);
                    }
                });

            fclose($out);
        };

        return response()->streamDownload($callback, $fileName, $headers);
    }

    public function templateCsv(): StreamedResponse
    {
        $fileName = 'template-produk.csv';
        $headers  = [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"$fileName\"",
        ];

        // cari id berikutnya agar contoh tidak tabrakan
        $nextId = (int) (Produk::max('id') ?? 0) + 1;

        $callback = function () use ($nextId) {
            $out = fopen('php://output', 'w');

            // BOM UTF-8 (biar Excel Windows aman)
            fprintf($out, chr(0xEF).chr(0xBB).chr(0xBF));

            // header
            fputcsv($out, ['id', 'nama', 'deskripsi', 'kategori', 'harga']); // <-- tambah kategori

            // contoh baris untuk mode=insert-id (id unik)
            fputcsv($out, [$nextId,     'Contoh Produk A', 'Deskripsi A', 'Elektronik', '3500']);
            fputcsv($out, [$nextId + 1, 'Contoh Produk B', 'Deskripsi B', 'Pakaian',    '12000']);

            fclose($out);
        };

        return response()->streamDownload($callback, $fileName, $headers);
    }

    /**
     * POST /api/produk/import?mode=upsert-id|insert-id|update-id
     */
    public function importCsv(Request $request)
    {
        $request->validate([
            'file' => ['required','file','mimetypes:text/plain,text/csv,application/csv,application/vnd.ms-excel'],
            'mode' => ['nullable','in:upsert-id,insert-id,update-id'],
        ]);

        $mode = $request->query('mode', 'upsert-id');

        $file = $request->file('file');
        $path = $file->getRealPath();

        $insert = 0; $update = 0; $skip = 0; $errors = [];
        $didExplicitIdInsert = false;

        DB::transaction(function () use ($path, $mode, &$insert, &$update, &$skip, &$errors, &$didExplicitIdInsert) {
            if (($fh = fopen($path, 'r')) === false) {
                throw new \RuntimeException('Tidak bisa membuka file.');
            }

            // Header + BOM
            $first = fgets($fh);
            if ($first === false) { fclose($fh); throw new \RuntimeException('File kosong.'); }
            if (strncmp($first, "\xEF\xBB\xBF", 3) === 0) { $first = substr($first, 3); }

            $header = str_getcsv(rtrim($first, "\r\n"));
            $map = array_flip(array_map('strtolower', $header)); // id,nama,deskripsi,kategori,harga

            foreach (['nama','harga'] as $col) {
                if (!array_key_exists($col, $map)) {
                    throw new \InvalidArgumentException("Kolom '$col' wajib ada di header CSV.");
                }
            }

            $line = 1;
            while (($row = fgetcsv($fh)) !== false) {
                $line++;

                $id        = trim($row[$map['id']] ?? '');
                $nama      = trim($row[$map['nama']] ?? '');
                $deskripsi = trim($row[$map['deskripsi']] ?? '');
                $kategori  = trim($row[$map['kategori']] ?? '');     // <-- baca kategori (opsional)
                $hargaRaw  = trim($row[$map['harga']] ?? '');

                // Normalisasi angka Indonesia
                $hargaSan = str_ireplace('rp', '', $hargaRaw);
                $hargaSan = str_replace(' ', '', $hargaSan);
                $hargaSan = str_replace('.', '', $hargaSan);
                $hargaSan = str_replace(',', '.', $hargaSan);
                $harga = is_numeric($hargaSan) ? (float)$hargaSan : 0.0;

                if ($nama === '' || $harga <= 0) {
                    $skip++; $errors[] = "Baris $line: nama/harga tidak valid."; continue;
                }

                if ($mode === 'insert-id') {
                    if ($id === '' || !is_numeric($id)) {
                        $skip++; $errors[] = "Baris $line: mode insert-id butuh kolom id numerik."; continue;
                    }
                    $idInt = (int) $id;
                    if (Produk::whereKey($idInt)->exists()) {
                        $skip++; $errors[] = "Baris $line: id $idInt sudah ada, dilewati."; continue;
                    }
                    $p = new Produk(['nama'=>$nama, 'deskripsi'=>$deskripsi, 'kategori'=>$kategori, 'harga'=>$harga]);
                    $p->id = $idInt;          // set id manual
                    $p->save();
                    $insert++; $didExplicitIdInsert = true;

                } elseif ($mode === 'update-id') {
                    if ($id === '' || !is_numeric($id)) {
                        $skip++; $errors[] = "Baris $line: mode update-id butuh kolom id numerik."; continue;
                    }
                    $p = Produk::find((int)$id);
                    if (!$p) { $skip++; $errors[] = "Baris $line: id {$id} tidak ditemukan, dilewati."; continue; }
                    $p->update(['nama'=>$nama, 'deskripsi'=>$deskripsi, 'kategori'=>$kategori, 'harga'=>$harga]);
                    $update++;

                } else { // upsert-id (default)
                    if ($id !== '' && is_numeric($id)) {
                        $affected = Produk::updateOrCreate(
                            ['id' => (int)$id],
                            ['nama'=>$nama, 'deskripsi'=>$deskripsi, 'kategori'=>$kategori, 'harga'=>$harga]
                        );
                        $affected->wasRecentlyCreated ? $insert++ : $update++;
                        if ($affected->wasRecentlyCreated) $didExplicitIdInsert = true;
                    } else {
                        Produk::create(['nama'=>$nama, 'deskripsi'=>$deskripsi, 'kategori'=>$kategori, 'harga'=>$harga]);
                        $insert++;
                    }
                }
            }

            fclose($fh);

            // Reseed sequence Postgres jika ada insert id manual
            if ($didExplicitIdInsert && DB::getDriverName() === 'pgsql') {
                $table = (new Produk())->getTable();
                DB::statement(
                    "SELECT setval(pg_get_serial_sequence('{$table}', 'id'), COALESCE((SELECT MAX(id) FROM {$table}), 1))"
                );
            }
        });

        return response()->json([
            'status' => 'ok',
            'mode'   => $mode,
            'insert' => $insert,
            'update' => $update,
            'skip'   => $skip,
            'errors' => $errors,
        ]);
    }

    // daftar kategori unik (untuk dropdown filter)
    public function categories()
    {
        return Produk::query()
            ->whereNotNull('kategori')
            ->distinct()
            ->orderBy('kategori')
            ->pluck('kategori');
    }
}
