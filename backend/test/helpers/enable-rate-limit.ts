/**
 * Import this FIRST in a spec that needs request throttling. `.env.test` turns it off for all
 * other specs, and ConfigModule reads the environment when AppModule is first imported, so the
 * override has to run before that import (imports are evaluated in source order).
 */
process.env.RATE_LIMIT_ENABLED = 'true';
