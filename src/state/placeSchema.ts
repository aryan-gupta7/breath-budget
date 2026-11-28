import { z } from 'zod';

export const Place = z.object({
  label: z.string().max(160),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  tz: z.string().max(64),
  utcOffsetSeconds: z.number().int(),
  labelSource: z.enum(['search', 'device-reverse', 'coords', 'sample']),
});
