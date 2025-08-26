<template>
  <div class="space-y-6">
    <!-- FORM + ACTIONS -->
    <div class="rounded-2xl border bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 class="mb-4 text-base font-medium">✚ Tambah Produk</h2>

      <!-- Actions -->
      <div class="mb-4 flex flex-wrap gap-3">
        <button type="button" @click="downloadTemplate"
                class="rounded-2xl border px-4 py-2 text-sm transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50">
          Unduh Template CSV
        </button>

        <button type="button" @click="exportCsv"
                class="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:opacity-90 dark:bg-white dark:text-slate-900">
          Export CSV
        </button>

        <label class="inline-flex cursor-pointer items-center gap-2 rounded-2xl border px-4 py-2 text-sm transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50">
          Import CSV
          <input ref="file" type="file" accept=".csv" class="hidden" @change="importCsv">
        </label>
      </div>

      <!-- Toolbar filter -->
      <div class="mb-4 grid gap-3 sm:grid-cols-3">
        <!-- Search -->
        <input
          v-model.trim="search"
          @input="debouncedFetch"
          type="text"
          placeholder="Cari nama / deskripsi / kategori…"
          class="rounded-2xl border px-4 py-2 text-sm outline-none
                 bg-white text-slate-900 placeholder-slate-500
                 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400
                 border-slate-300 dark:border-slate-700
                 caret-slate-700 dark:caret-slate-200"
        />

        <!-- Kategori -->
        <select v-model="selectedKategori" @change="getProduk"
                class="rounded-2xl border px-4 py-2 text-sm outline-none
                       bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100
                       border-slate-300 dark:border-slate-700">
          <option value="">Semua kategori</option>
          <option v-for="k in kategoriOptions" :key="k" :value="k">{{ k }}</option>
        </select>

        <!-- Sort -->
        <select v-model="sort" @change="getProduk"
                class="rounded-2xl border px-4 py-2 text-sm outline-none
                       bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-100
                       border-slate-300 dark:border-slate-700">
          <option value="desc">Terbaru</option>
          <option value="asc">Terlama</option>
        </select>
      </div>

      <!-- Form CRUD -->
      <form @submit.prevent="simpanProduk" class="grid gap-3">
        <div>
          <label class="mb-1 block text-sm opacity-80">Nama Produk</label>
          <input v-model="form.nama" type="text" required
                 class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-800" />
        </div>

        <div>
          <label class="mb-1 block text-sm opacity-80">Deskripsi</label>
          <textarea v-model="form.deskripsi" rows="3"
                    class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-800"></textarea>
        </div>

        <div>
          <label class="mb-1 block text-sm opacity-80">Kategori (opsional)</label>
          <input v-model="form.kategori" type="text"
                 class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-800" />
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
          <div>
            <label class="mb-1 block text-sm opacity-80">Harga</label>
            <input v-model.number="form.harga" type="number" min="0" required
                   class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-800" />
          </div>
          <div class="flex gap-3">
            <button type="submit"
                    class="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:opacity-90 dark:bg-white dark:text-slate-900">
              {{ form.id ? "Update" : "Tambah" }}
            </button>
            <button v-if="form.id" type="button" @click="resetForm"
                    class="inline-flex items-center justify-center rounded-2xl border px-4 py-2 text-sm transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50">
              Batal
            </button>
          </div>
        </div>
      </form>

      <!-- panel debug -->
      <div v-if="errorMsg" class="mt-3 rounded-xl border border-rose-300/50 bg-rose-50/40 p-3 text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-300">
        {{ errorMsg }}<br />
        <span v-if="lastStatus">Status: {{ lastStatus }}</span>
      </div>
    </div>

    <!-- Tabel -->
    <div class="rounded-2xl border bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y text-sm dark:divide-slate-800">
          <thead class="bg-slate-100/80 dark:bg-slate-800/60">
            <tr class="text-left font-medium">
              <th class="px-4 py-3">No</th>
              <th class="px-4 py-3">Nama</th>
              <th class="px-4 py-3">Deskripsi</th>
              <th class="px-4 py-3 text-right">Harga</th>
              <th class="px-4 py-3">Kategori</th>
              <th class="px-4 py-3">Aksi</th>
            </tr>
          </thead>

          <tbody class="divide-y dark:divide-slate-800">
            <tr v-if="loading">
              <td colspan="6" class="px-4 py-6 text-center opacity-70">Loading…</td>
            </tr>

            <tr v-else-if="produkList.length === 0">
              <td colspan="6" class="px-4 py-6 text-center opacity-70">Belum ada produk.</td>
            </tr>

            <template v-else>
              <tr v-for="(produk, index) in produkList" :key="'row-'+produk.id"
                  class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                <td class="px-4 py-3">{{ index + 1 }}</td>
                <td class="px-4 py-3 font-medium">{{ produk.nama }}</td>
                <td class="px-4 py-3 opacity-80">{{ produk.deskripsi || '—' }}</td>
                <td class="px-4 py-3 text-right font-medium">{{ rupiah(produk.harga) }}</td>
                <td class="px-4 py-3">{{ produk.kategori || '—' }}</td>
                <td class="px-4 py-3">
                  <div class="flex gap-2">
                    <button @click="editProduk(produk)" class="rounded-xl bg-amber-500/90 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-500">
                      Edit
                    </button>
                    <button @click="hapusProduk(produk.id)" class="rounded-xl bg-rose-500/90 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500">
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>

        </table>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      produkList: [],
      kategoriOptions: [],
      selectedKategori: '',
      search: '',
      sort: 'desc',
      loading: false,
      importing: false,
      errorMsg: '',
      lastStatus: null,
      debounceTimer: null,
      form: { id: null, nama: '', deskripsi: '', kategori: '', harga: '' },
    }
  },

  methods: {
    // utils
    rupiah(n) {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })
        .format(Number(n || 0)).replace(',00','')
    },
    normalizePayload(json) {
      if (Array.isArray(json)) return json
      if (json && Array.isArray(json.data)) return json.data
      if (json && json.data && Array.isArray(json.data.data)) return json.data.data
      if (Array.isArray(json.items)) return json.items
      return []
    },
    debouncedFetch() {
      clearTimeout(this.debounceTimer)
      this.debounceTimer = setTimeout(() => this.getProduk(), 300)
    },

    // fetch list
    async getProduk() {
      this.loading = true
      this.errorMsg = ''
      try {
        const params = new URLSearchParams()
        if (this.search) params.set('q', this.search)
        if (this.selectedKategori) params.set('kategori', this.selectedKategori)
        if (this.sort) params.set('sort', this.sort)

        const url = `${window.location.origin}/api/produk${params.toString() ? `?${params}` : ''}`
        const res = await fetch(url, { headers: { Accept: 'application/json' } })
        const text = await res.text()
        this.lastStatus = res.status
        if (!res.ok) throw new Error(text || `HTTP ${res.status}`)

        let json; try { json = JSON.parse(text) } catch { json = [] }
        this.produkList = this.normalizePayload(json)
      } catch (e) {
        console.error('[GET /api/produk] gagal:', e)
        this.errorMsg = 'Tidak bisa mengambil data produk. Cek server Laravel / respons API.'
        this.produkList = []
      } finally {
        this.loading = false
      }
    },

    async getKategoriOptions() {
      try {
        const res = await fetch(`${window.location.origin}/api/produk/kategori`, { headers: { Accept: 'application/json' } })
        if (!res.ok) throw new Error(await res.text())
        const list = await res.json()
        this.kategoriOptions = Array.from(new Set(Array.isArray(list) ? list : [])).sort()
      } catch (e) {
        console.warn('Gagal memuat daftar kategori:', e)
        this.kategoriOptions = []
      }
    },

    // CRUD
    async simpanProduk() {
      try {
        let url = `${window.location.origin}/api/produk`, method = 'POST'
        if (this.form.id) { url = `${window.location.origin}/api/produk/${this.form.id}`; method = 'PUT' }
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(this.form),
        })
        if (!res.ok) throw new Error(await res.text())
        this.resetForm()
        await this.getProduk()
        await this.getKategoriOptions()
      } catch (e) {
        console.error(e)
        alert('Terjadi kesalahan saat menyimpan produk!')
      }
    },
    editProduk(p) { this.form = { ...p } },
    async hapusProduk(id) {
      if (!confirm('Yakin mau hapus produk ini?')) return
      try {
        const url = `${window.location.origin}/api/produk/${id}`
        const res = await fetch(url, { method: 'DELETE', headers: { Accept: 'application/json' } })
        if (!res.ok) throw new Error(await res.text())
        await this.getProduk()
        await this.getKategoriOptions()
      } catch (e) {
        console.error(e)
        alert('Terjadi kesalahan saat menghapus produk!')
      }
    },
    resetForm() { this.form = { id: null, nama: '', deskripsi: '', kategori: '', harga: '' } },

    // Export / Template
    async exportCsv() {
      try {
        const res = await fetch(`${window.location.origin}/api/produk/export`)
        if (!res.ok) throw new Error(await res.text())
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `produk-${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.csv`
        document.body.appendChild(a); a.click(); a.remove()
        setTimeout(() => URL.revokeObjectURL(url), 500)
      } catch (e) {
        console.error(e); alert('Gagal export CSV.')
      }
    },
    async downloadTemplate() {
      try {
        const res = await fetch(`${window.location.origin}/api/produk/template`)
        if (!res.ok) throw new Error(await res.text())
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url; a.download = 'template-produk.csv'
        document.body.appendChild(a); a.click(); a.remove()
        setTimeout(() => URL.revokeObjectURL(url), 500)
      } catch (e) {
        console.error(e); alert('Gagal unduh template.')
      }
    },

    // Import
    async importCsv(e) {
      const file = e.target.files && e.target.files[0]
      if (!file) return
      this.importing = true
      try {
        const fd = new FormData()
        fd.append('file', file)
        const res = await fetch(`${window.location.origin}/api/produk/import?mode=insert-id`, { method: 'POST', body: fd })
        const json = await res.json().catch(() => null)
        if (!res.ok || !json || json.status !== 'ok') {
          throw new Error((json && (json.message || JSON.stringify(json))) || (await res.text()))
        }
        alert(`Import selesai.\nMode: ${json.mode}\nInsert: ${json.insert}\nUpdate: ${json.update}\nSkip: ${json.skip}`)
        await this.getProduk()
        await this.getKategoriOptions()
      } catch (err) {
        console.error(err); alert('Import gagal. Pastikan format CSV benar.')
      } finally {
        this.importing = false
        if (this.$refs.file) this.$refs.file.value = null
      }
    },
  },

  async mounted() {
    await Promise.all([this.getProduk(), this.getKategoriOptions()])
  },
}
</script>
