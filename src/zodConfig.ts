import { z } from 'zod';

// zod's JIT compiles validators with new Function(), which the CSP (no unsafe-eval) forbids.
// This module must be imported before any schema is created.
z.config({ jitless: true });
