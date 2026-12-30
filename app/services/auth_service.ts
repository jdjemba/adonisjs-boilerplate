import hash from '@adonisjs/core/services/hash'
import { type ForDoingSomething } from '#ports/for_doing_something'
import { ForStoringUsers } from '#ports/for_storing_users'
import { inject } from '@adonisjs/core/container'
import User from '#models/user'

@inject()
export default class AuthService implements ForDoingSomething {
  constructor(private userRepository: ForStoringUsers) {}

  async signUp(user: {
    firstName: string | null
    lastName: string | null
    email: string
    password: string
  }): Promise<User> {
    return await this.userRepository.saveUser(user)
  }

  async validateCredentials(email: string, password: string) {
    const user = await this.userRepository.findUserByEmail(email)
    if (!user) {
      await hash.use('scrypt').make(password)
      return null
    }

    const isValid = await hash.verify(user.password, password)
    if (!isValid) {
      return null
    }

    if (hash.needsReHash(user.password)) {
      await this.userRepository.updatePassword(user, password)
    }

    return user
  }
}
