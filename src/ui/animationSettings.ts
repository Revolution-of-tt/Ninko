// Street Life animation settings (M8). Visual only: nothing here changes a game number,
// so these live with the screens, not in game-data.json. Tweak freely.

export type CustomerKind = 'workers' | 'sailors' | 'salarymen' | 'merchants';

export const streetLifeSettings = {
  /** Dots set off during the first N seconds. */
  launchSeconds: 3,
  /** Each dot walks for a time between these (seconds). */
  walkSeconds: [1.4, 2.2] as const,
  /** How long an income number floats up after the last dot arrives (seconds). */
  floatSeconds: 1.3,
  /** With "reduce motion" on: no walking dots, numbers shown for this long. */
  reducedMotionSeconds: 2,

  /** One dot per this much income, with a minimum and maximum per business. */
  yenPerDot: 150,
  minDotsPerBusiness: 1,
  maxDotsPerBusiness: 30,
  /** Every Shops block gets a few dots so the shopping street looks alive (no effect on rent). */
  shopDots: [3, 5] as const,

  /** Dot radius in pixels. */
  dotRadius: 4,

  /**
   * PLACEHOLDER colours and source mapping (the GDD doesn't define them yet; asked the designer).
   * Each source block sends these kinds of customers.
   */
  customers: {
    workers: { label: 'Workers', color: '#C2410C' },
    sailors: { label: 'Sailors', color: '#1D4ED8' },
    salarymen: { label: 'Salarymen', color: '#4B5563' },
    merchants: { label: 'Merchants', color: '#15803D' },
  } satisfies Record<CustomerKind, { label: string; color: string }>,
  sources: {
    FAC: ['workers'],
    PORT: ['sailors'],
    OFF: ['salarymen'],
    STN: ['salarymen', 'merchants'],
    SHR: ['merchants'],
  } as Record<string, CustomerKind[]>,
};

export type StreetLifeSettings = typeof streetLifeSettings;
