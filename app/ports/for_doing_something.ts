import type User from '#models/user'

export abstract class ForDoingSomething {
  abstract signUp(user: {
    firstName: string | null
    lastName: string | null
    email: string
    password: string
  }): Promise<User>

  abstract validateCredentials(email: string, password: string): Promise<User | null>
}
