export const ReturnStatus = {
  REQUESTED: 1,
  OPEN: 0,
  RECEIVED: 2,
  PARTIALLY_RECEIVED: 3,
  CANCELED: 4,
} as const

export type ReturnStatus = (typeof ReturnStatus)[keyof typeof ReturnStatus]
