import { z } from 'zod';

// Without this, Zod probes `new Function` when a schema is created, which the Content Security
// Policy (docker/) blocks and reports. Import `z` from here so that it is set before any schema.
z.config({ jitless: true });

export { z };
