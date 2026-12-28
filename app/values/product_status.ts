export const ProductStatus = {
  DRAFT: 0,
  PROPOSED: 1,
  PUBLISHED: 2,
  REJECTED: 3,
  ARCHIVED: 4,
} as const

export type ProductStatus = (typeof ProductStatus)[keyof typeof ProductStatus]
