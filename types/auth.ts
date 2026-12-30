/** An email and a password that a person types to prove who they are. */
export type Credentials = {
  /** The email of the account, compared without regard to case. */
  email: string
  /** The password in clear text. The app never stores it. */
  password: string
}

/** The data of an account to create. */
export type NewAccount = Credentials & {
  /** The first name, or null when the visitor gives none. */
  firstName: string | null
  /** The last name, or null when the visitor gives none. */
  lastName: string | null
}

/** An user to write to the user storage. */
export type UserToStore = {
  /** The email, in lowercase. */
  email: string
  /** The password, in clear text. */
  password: string
  firstName: string | null
  lastName: string | null
}

/** An active user that the user storage finds. */
export type StoredUser = {
  /** The `appId` of the user. */
  id: string
  /** The hash of the password. */
  passwordHash: string
}
