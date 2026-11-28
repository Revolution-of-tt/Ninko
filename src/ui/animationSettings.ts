// Street Life animation settings (M8). Visual only: nothing here changes a game number,
// so these live with the screens, not in game-data.json. Tweak freely.

export type CustomerKind = 'workers' | 'sailors' | 'salarymen' | 'merchants';

export const streetLifeSettings = {
  /** Dots set off during the first N seconds. */
  launchSeconds: 3,
  /** Walking speed in tiles per second (each dot varies ±15%), kept within these times (seconds). */
  walkSpeed: 4,
  walkSeconds: [1.2, 2.8] as const,
  /** How long an income number floats up after the last dot arrives (seconds). */
  floatSeconds: 1.3,
  /** Stage 2: each fight's moment on its target tile, before the customers walk (seconds). */
  fightSeconds: 1.5,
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
  /** How far from the middle of the road a dot may walk, as a share of the road's width. */
  laneSpread: 0.3,

  /**
   * Placeholder colours (kept by the designer for Stage 1). Each source block sends these
   * kinds of customers: Workers from the Factory, Sailors from the Port, Salarymen from the
   * Offices and Station, Merchants from the Station and Shrine.
   */
  customers: {
    workers: { label: 'Workers', color: '#8A5A2B' }, // brown (S5b): vermilion means the rival only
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
  /** If a kind's source isn't on the map, it comes from the nearest of these instead. */
  fallbackSources: ['FAC', 'OFF', 'PORT', 'STN'],
};

export type StreetLifeSettings = typeof streetLifeSettings;

/** S5a: rival turn replay and the guide (visual only). */
export const replaySettings = {
  /** Each rival move shows this long (seconds). */
  stepSeconds: 0.6,
  /** Pause after the last move before the replay ends by itself (seconds). */
  endPauseSeconds: 0.6,
};
