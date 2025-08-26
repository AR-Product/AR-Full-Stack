<template>
  <div class="min-h-screen flex flex-col">
    <!-- NAV -->
    <!-- HEADER -->
<header
  class="sticky top-0 z-20 border-b border-slate-200/60 bg-white/70 backdrop-blur-md
         dark:border-slate-800 dark:bg-slate-900/60"
>
  <div class="mx-auto max-w-6xl grid grid-cols-3 items-center h-14 px-4">
    <!-- Kiri: Brand -->
    <a href="/landing" class="justify-self-start font-semibold tracking-tight flex items-center">
      <span class="rounded-lg bg-slate-900 px-2 py-1 text-white dark:bg-white dark:text-slate-900">AR</span>
      <span class="ml-2">Products</span>
    </a>

    <!-- Tengah: Nav (samakan dengan landing) -->
    <nav class="justify-self-center hidden sm:flex items-center gap-6 text-sm">
      <a href="/landing" class="opacity-80 hover:opacity-100">Beranda</a>
      <a href="/produk"  class="opacity-80 hover:opacity-100">CRUD Vue</a>
      <a href="/api/produk" class="opacity-80 hover:opacity-100">API</a>
    </nav>

    <!-- Kanan: ruang penyeimbang (opsional tombol "Source") -->
    <div class="justify-self-end hidden sm:block">
      <!-- contoh tombol, kalau mau sama persis:
      <a href="https://github.com/..." target="_blank"
         class="rounded-xl px-3 py-1.5 border border-slate-300 hover:bg-slate-50
                dark:border-slate-700 dark:hover:bg-slate-800/50">
        Source
      </a>
      -->
    </div>
  </div>
</header>


    <!-- MAIN -->
    <main class="mx-auto w-full max-w-6xl px-4 py-10 flex-1">
      <h1 class="mb-6 text-2xl font-semibold">Daftar Produk</h1>
      <ProdukList />
    </main>

    <!-- FOOTER -->
    <footer class="border-t border-slate-200/70 py-8 text-sm dark:border-slate-800">
      <div class="mx-auto max-w-6xl px-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p class="opacity-75">© {{ year }} AR Products</p>
        <p class="opacity-75">Built with Laravel · Vue · Docker · Nginx · PostgreSQL</p>
      </div>
    </footer>
  </div>
</template>

<script>
import ProdukList from './components/ProdukList.vue'

export default {
  name: 'App',
  components: { ProdukList },
  computed: {
    year() { return new Date().getFullYear() }
  }
}
</script>
