const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  publicPath: '/produk/',
  transpileDependencies: true,
  devServer: {
    port: 8080,
    proxy: {
      '/api': { target: 'http://localhost', changeOrigin: true },
      '/sanctum': { target: 'http://localhost', changeOrigin: true }, // aman dibiarkan
    }
  }
})
