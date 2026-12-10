import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'

const SW_FILE = 'sw.js'
const IGNORED = [/\.map$/, /^sw\.js$/, /^\.DS_Store$/]

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? listFiles(full) : [full]
  })
}

/**
 * Injeta no service worker gerado (public/sw.js → dist/sw.js) a lista de
 * arquivos do build e uma versão de cache derivada do conteúdo, para que o
 * shell da aplicação fique disponível offline e seja atualizado a cada deploy.
 */
export function serviceWorkerPrecache(): Plugin {
  let config: ResolvedConfig

  return {
    name: 'meu-ritmo:service-worker-precache',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    closeBundle() {
      const outDir = config.build.outDir
      const swPath = join(outDir, SW_FILE)
      if (!existsSync(swPath)) return

      const hash = createHash('sha256')
      const files = listFiles(outDir)
        .map((file) => relative(outDir, file).split(sep).join('/'))
        .filter((file) => !IGNORED.some((pattern) => pattern.test(file)))
        .sort()

      for (const file of files) {
        hash.update(file)
        hash.update(readFileSync(join(outDir, file)))
      }

      const base = config.base.endsWith('/') ? config.base : `${config.base}/`
      const urls = [base, ...files.filter((f) => f !== 'index.html').map((f) => base + f)]
      const version = hash.digest('hex').slice(0, 12)

      const source = readFileSync(swPath, 'utf8')
        .replace('self.__PRECACHE_URLS__', JSON.stringify(urls))
        .replace('self.__CACHE_VERSION__', JSON.stringify(version))

      writeFileSync(swPath, source)
    },
  }
}
