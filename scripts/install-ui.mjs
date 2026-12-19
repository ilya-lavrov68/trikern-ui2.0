import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"

// The CLI can report a registry error while returning status 0. Fail early
// on a missing registry and verify representative files after it finishes.
const registry = "https://ui.shadcn.com/r/styles/base-maia/registry.json"
try {
  const response = await fetch(registry, { signal: AbortSignal.timeout(15000) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  await response.json()
} catch (error) {
  console.error(`Не удалось открыть официальный реестр ${registry}: ${error.message}`)
  process.exit(1)
}

const command = process.platform === "win32" ? "npx.cmd" : "npx"
const result = spawnSync(command, ["shadcn@latest", "add", "--all", "--yes"], {
  stdio: "inherit",
  shell: process.platform === "win32",
})
if (result.error || result.status !== 0) {
  console.error("Не удалось выполнить shadcn CLI.", result.error?.message ?? "")
  process.exit(result.status || 1)
}
for (const name of ["accordion", "button", "input", "dialog"]) {
  if (!existsSync(`components/ui/${name}.tsx`)) {
    console.error(`Установка не завершена: отсутствует components/ui/${name}.tsx`)
    process.exit(1)
  }
}
console.log("Команда завершена. Проверьте изменения файлов и выполните npm run build.")
