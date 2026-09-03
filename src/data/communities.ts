// Deprecated: this file held illustrative mock network communities from
// the original demo build. The real SIH dataset does not include the
// communication-graph data needed to detect communities, so
// getCaseData() in `transform.ts` returns an empty communities list per
// case instead of inventing structure. Kept as an empty stub (rather than
// deleted) because this environment has no delete access to the project
// folder; nothing imports this file.
import type { Community } from '@/types';

export const communities: Community[] = [];
