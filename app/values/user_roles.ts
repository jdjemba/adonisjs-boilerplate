export const UserRoles = {
  USER: 0,
  ADMIN: 1,
} as const

export type UserRoles = (typeof UserRoles)[keyof typeof UserRoles]
