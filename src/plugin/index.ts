import path from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { HealthVaultStore } from '../core/vault.js'
import { createTools } from './tools.js'

export const name = 'dsh-health-vault'
export const inject = ['tools']

export * from '../core/dictionary.js'
export * from '../core/vault.js'

export async function apply(ctx: Context): Promise<void> {
  const baseDir =
    process.env.DSH_HEALTH_VAULT_HOME ??
    path.join(process.env.DSH_HOME ?? process.cwd(), 'storages', 'dsh-health-vault')
  const passphrase = process.env.DSH_HEALTH_VAULT_PASSPHRASE

  const fiber = (ctx as { fiber?: { isDisposed?: boolean; uid?: number | null; signal?: AbortSignal } }).fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted || fiber?.uid === null) return

  const vault = new HealthVaultStore(baseDir, passphrase)
  const host = ctx as unknown as {
    tools?: { register: (tool: unknown) => (() => void) | void }
    effect?: (callback: () => (() => void) | void, label?: string) => void
  }

  const registerTools = () => {
    const disposers = createTools(vault, fiber?.signal).map((tool) => host.tools?.register(tool))
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        const dispose = disposers[i]
        if (typeof dispose === 'function') dispose()
      }
    }
  }

  if (typeof host.effect === 'function') host.effect(registerTools, 'dsh-health-vault: tools')
  else registerTools()
}
