import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const checkout = fileURLToPath(new URL('../', import.meta.url));
const CHECKOUT_ID_LENGTH = 12;
const checkoutId = createHash('sha256').update(checkout).digest('hex').slice(0, CHECKOUT_ID_LENGTH);

export const testArtifactsRoot = resolve(
  checkout,
  process.env.CAPTIONOFFLINE_TEST_ARTIFACTS_DIR ||
    join(tmpdir(), 'captionoffline-test-artifacts', checkoutId)
);
