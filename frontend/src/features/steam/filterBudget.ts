/**
 * Steam budget (CLAUDE.md §8): at most 2 SVG-filtered (feTurbulence/feDisplacementMap) elements on
 * screen. Wisps request a slot while they are in view and release it when they leave; a wisp that
 * gets no slot renders its unfiltered fallback.
 */
export const MAX_FILTERED_ON_SCREEN = 2

const holders = new Set<string>()
const waiters = new Map<string, () => void>()

export function requestFilterSlot(id: string, onGranted: () => void): boolean {
  if (holders.has(id)) return true
  if (holders.size < MAX_FILTERED_ON_SCREEN) {
    holders.add(id)
    waiters.delete(id)
    return true
  }
  waiters.set(id, onGranted)
  return false
}

export function releaseFilterSlot(id: string): void {
  waiters.delete(id)
  if (!holders.delete(id)) return
  const next = waiters.entries().next()
  if (!next.done) {
    const [nextId, grant] = next.value
    waiters.delete(nextId)
    holders.add(nextId)
    grant()
  }
}
