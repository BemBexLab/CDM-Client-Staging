export type LeaseFilterOption = {
  value?: string;
  count?: number;
};

export type LeaseFilterOptions = {
  makes?: LeaseFilterOption[];
  modelsByMake?: Record<string, string[]>;
};

const displayMake = (make: string) => {
  const trimmed = make.trim();
  return trimmed ? `${trimmed[0].toUpperCase()}${trimmed.slice(1).toLowerCase()}` : "";
};

/**
 * Combines makes that differ only by letter case.  The API is authoritative for
 * which listings are eligible; this also keeps old/cached responses tidy.
 */
export function normalizeLeaseFilterOptions(options: LeaseFilterOptions) {
  const grouped = new Map<string, { label: string; count: number; models: string[] }>();

  const ensureMake = (rawMake: string) => {
    const key = rawMake.trim().toLocaleLowerCase();
    if (!key) return null;

    let make = grouped.get(key);
    if (!make) {
      make = { label: displayMake(rawMake), count: 0, models: [] };
      grouped.set(key, make);
    }
    return make;
  };

  (options.makes || []).forEach(({ value, count }) => {
    if (!value) return;
    const make = ensureMake(String(value));
    if (make) make.count += Number(count || 0);
  });

  Object.entries(options.modelsByMake || {}).forEach(([rawMake, rawModels]) => {
    const make = ensureMake(rawMake);
    if (!make) return;

    rawModels.forEach((model) => {
      const trimmedModel = model?.trim();
      if (
        trimmedModel &&
        !make.models.some((existingModel) => existingModel.toLocaleLowerCase() === trimmedModel.toLocaleLowerCase())
      ) {
        make.models.push(trimmedModel);
      }
    });
  });

  const entries = Array.from(grouped.values()).sort((a, b) => a.label.localeCompare(b.label));
  return {
    makes: entries.map(({ label, count, models }) => ({ label, count: count || models.length })),
    modelsByMake: Object.fromEntries(
      entries.map(({ label, models }) => [label, models.sort((a, b) => a.localeCompare(b))])
    ) as Record<string, string[]>,
  };
}
