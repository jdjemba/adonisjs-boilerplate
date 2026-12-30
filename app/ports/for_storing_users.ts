import type User from '#models/user'

/**
 * DRIVEN PORT (Required Interface)
 * The app keeps its users here and reads them back.
 */
export abstract class ForStoringUsers {
  /**
   * Return all the users stored in the repository
   */
  abstract findAllUsers(): Promise<User[]>

  /**
   * Return the user with this email, or null if no user has it.
   */
  abstract findUserByEmail(email: string): Promise<User | null>

  /**
   * Store a new user.
   */
  abstract saveUser(user: {
    firstName: string | null
    lastName: string | null
    email: string
    password: string
  }): Promise<User>

  /**
   * Set a new password for this user. Pass it in clear text.
   */
  abstract updatePassword(user: User, password: string): Promise<void>
}
