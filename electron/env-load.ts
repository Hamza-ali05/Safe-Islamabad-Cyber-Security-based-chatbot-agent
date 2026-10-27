import fs from 'fs'
import path from 'path'

/** Load KEY=VALUE pairs from a local env file into process.env (does not override existing). */
export function loadEnvFile(filePath: string): void {
  if (!fs.existsSync(filePath)) return
  const text = fs.readFileSync(filePath, 'utf-8')
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const i = line.indexOf('=')
    if (i <= 0) continue
    const key = line.slice(0, i).trim()
    let val = line.slice(i + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    if (!(key in process.env) || !process.env[key]) {
      process.env[key] = val
    }
  }
}

export function loadProjectEnv(projectRoot: string): void {
  for (const name of ['.env.local', '.env']) {
    loadEnvFile(path.join(projectRoot, name))
  }
}
