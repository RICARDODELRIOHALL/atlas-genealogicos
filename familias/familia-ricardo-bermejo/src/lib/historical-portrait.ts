interface HistoricalPortrait {
  url: string;
  alt: string;
  caption: string;
  source: string;
  sourceLabel: string;
  license?: string;
}

// Register only verified portraits that can be published.
const portraits: Readonly<Record<string, HistoricalPortrait>> = {};

export function historicalPortrait(fsId: string | undefined) {
  return fsId ? portraits[fsId.trim().toUpperCase()] : undefined;
}
