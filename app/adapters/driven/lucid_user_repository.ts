import User from '#models/user'
import type { ForStoringUsers } from '#ports/for_storing_users'
import type { UserToStore } from '#types/auth'

export default class LucidUserRepository implements ForStoringUsers {
  // flow-allow models.md: no caller yet, so no page size to pick.
  // shortcut: no limit, add paginate when a page lists users.
  findAllUsers(): Promise<User[]> {
    return User.query().orderBy('createdAt', 'asc')
  }

  async findUserByEmail(email: string): Promise<User | null> {
    const userRecord = await User.findBy('email', email)
    return userRecord
  }

  async saveUser(user: UserToStore) {
    const userRecord = await User.create({
      email: user.email,
      password: user.password,
      firstName: user.firstName,
      lastName: user.lastName,
    })

    return userRecord
  }

  async updatePassword(user: User, password: string) {
    user.password = password
    await user.save()
  }
}
