import { copyFile, mkdir } from 'node:fs/promises'
import { build, context } from 'esbuild'

// EAF loads dist/index.html from file:// and forces classic script tags.
const options = {
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  target: 'chrome87',
  outfile: 'dist/main.js',
}

await mkdir('dist', { recursive: true })
await copyFile('src/index.html', 'dist/index.html')

if (process.argv.includes('--serve')) {
  const ctx = await context(options)
  await ctx.watch()
  const { port } = await ctx.serve({ servedir: 'dist', host: '127.0.0.1', port: 8080 })
  console.log(`http://127.0.0.1:${port}/`)
} else {
  await build({ ...options, minify: true })
}
