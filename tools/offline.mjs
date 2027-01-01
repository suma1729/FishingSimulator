import { build } from 'vite'
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { extname } from 'node:path'

const mime = {
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}
function data(file, bytes = readFileSync(file)) {
  return (
    'data:' +
    mime[extname(file)] +
    ';base64,' +
    Buffer.from(bytes).toString('base64')
  )
}
const images = Object.fromEntries(
  readdirSync('public/lake').map((name) => [name, data('public/lake/' + name)]),
)
const bundle = await build({
  plugins: [
    {
      name: 'offline-lake',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/src/lake.js')) return
        const lookup = "import.meta.env.BASE_URL + 'lake/' + name + '.' + ext"
        if (!code.includes(lookup)) throw Error('Lake URL expression changed')
        return code.replace(
          lookup,
          () => JSON.stringify(images) + "[name + '.' + ext]",
        )
      },
    },
  ],
  build: {
    write: false,
    modulePreload: false,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const files = bundle.output
const css = files
  .find((f) => f.fileName.endsWith('.css'))
  .source.replace(/url\(["']?\/([^)"']+)["']?\)/g, (_, name) => {
    const file = files.find((f) => f.fileName === name)
    return 'url(' + data('public/' + name, file?.source) + ')'
  })
const script = files
  .find((f) => f.type === 'chunk')
  .code.replace(/<\/script/gi, '<\\/script')
const html = readFileSync('index.html', 'utf8')
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    /<script.*<\/script>/,
    () => '<script type="module">' + script + '</script>',
  )
mkdirSync('dist', { recursive: true })
writeFileSync('dist/Stillwater.html', html)
