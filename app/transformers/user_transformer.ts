import type User from '#models/user'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class UserTransformer extends BaseTransformer<User> {
  toObject() {
    return {
      id: this.resource.appId,
      ...this.pick(this.resource, [
        'firstName',
        'lastName',
        'email',
        'createdAt',
        'updatedAt',
        'initials',
      ]),
    }
  }
}
