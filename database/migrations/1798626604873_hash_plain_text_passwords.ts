import { BaseSchema } from '@adonisjs/lucid/schema'
import hash from '@adonisjs/core/services/hash'

/**
 * Sign-up stored passwords in clear text before the hook on User hashed them.
 * This migration hashes each password that is not a hash yet.
 */
export default class extends BaseSchema {
  async up() {
    this.defer(async (db) => {
      const users = await db.from('users').select('id', 'password')
      for (const user of users) {
        if (hash.isValidHash(user.password)) continue

        await db
          .from('users')
          .where('id', user.id)
          .update({ password: await hash.make(user.password) })
      }
    })
  }

  async down() {
    // A hash can't turn back into the password, so there is nothing to undo.
  }
}
