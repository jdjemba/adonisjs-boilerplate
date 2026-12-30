import { UserSchema } from '#database/schema'
import { beforeSave } from '@adonisjs/lucid/orm'
import hash from '@adonisjs/core/services/hash'

export default class User extends UserSchema {
  // flow-allow cryptography.md: no withAuthFinder mixin. AuthService checks the password. This hook hashes it on save.
  @beforeSave()
  static async hashPassword(user: User) {
    if (user.$dirty.password) {
      user.password = await hash.make(user.password)
    }
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`.trim()
  }

  get initials() {
    if (this.firstName && this.lastName) {
      return `${this.firstName.charAt(0)}${this.lastName.charAt(0)}`.toUpperCase()
    }

    const name = this.firstName ?? this.lastName
    if (name) {
      return name.slice(0, 2).toUpperCase()
    }

    const [local, domain] = this.email.split('@')
    return `${local.charAt(0)}${domain.charAt(0)}`.toUpperCase()
  }
}
