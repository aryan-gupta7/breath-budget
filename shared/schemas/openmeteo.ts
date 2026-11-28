import { z } from 'zod';

/** Open-Meteo / BigDataCloud response schemas (spec 3.2). A parse failure is treated like a network failure. */
const num = z.number().nullable();

export const AirResponse = z
  .object({
    latitude: z.number(),
    longitude: z.number(),
    utc_offset_seconds: z.number().int(),
    timezone: z.string().max(64),
    current: z.object({
      time: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),
      pm2_5: num,
      pm10: num,
      us_aqi: num,
    }),
    hourly: z.object({
      time: z
        .array(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:00$/))
        .min(24)
        .max(200),
      pm2_5: z.array(num),
      pm10: z.array(num),
      us_aqi: z.array(num),
    }),
  })
  .refine((r) => [r.hourly.pm2_5, r.hourly.pm10].every((a) => a.length === r.hourly.time.length));
export type AirResponseT = z.infer<typeof AirResponse>;

export const GeoResponse = z.object({
  results: z
    .array(
      z.object({
        id: z.number(),
        name: z.string().max(120),
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        country_code: z.string().max(3).optional(),
        admin1: z.string().max(120).optional(),
        country: z.string().max(120).optional(),
        timezone: z.string().max(64).optional(),
      }),
    )
    .optional(),
});
export type GeoResponseT = z.infer<typeof GeoResponse>;

export const ReverseResponse = z.object({
  city: z.string().optional(),
  locality: z.string().optional(),
  principalSubdivision: z.string().optional(),
  countryName: z.string().optional(),
});
