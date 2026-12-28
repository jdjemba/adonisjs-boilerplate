export const RefundStatus = {
  PENDING: 0,
  SUCCEEDED: 1,
  FAILED: 2,
} as const

export type RefundStatus = (typeof RefundStatus)[keyof typeof RefundStatus]
