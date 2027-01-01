import type { Browser } from 'playwright'
import type { StudioFiles } from 'qb-scada/preview'

export function renderInBrowser(
  browser: Browser,
  files: StudioFiles
): Promise<{ preview: string; report: string }>
