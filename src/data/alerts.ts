// Deprecated: this file held illustrative mock anomaly alerts from the
// original demo build. The real SIH dataset does not include the
// call-frequency/transaction data needed to detect behavioural anomalies,
// so getCaseData() in `transform.ts` returns an empty alerts list per case
// instead of inventing signals. Kept as an empty stub (rather than deleted)
// because this environment has no delete access to the project folder;
// nothing imports this file.
import type { Alert } from '@/types';

export const alerts: Alert[] = [];
