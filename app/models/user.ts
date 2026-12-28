import { UserSchema } from '#database/schema'

export default class User extends UserSchema {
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
