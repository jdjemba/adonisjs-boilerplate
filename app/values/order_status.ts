export const OrderStatus = {
  PENDING: 0,
  DRAFT: 1,
  COMPLETED: 2,
  CANCELED: 3,
  ARCHIVED: 4,
  REQUIRES_ACTION: 5,
} as const

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus]
