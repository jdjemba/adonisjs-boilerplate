import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('app_id', 26).notNullable().unique()
      table.string('first_name').nullable()
      table.string('last_name').nullable()
      table.string('email', 254).notNullable().unique()
      table.string('password').notNullable()
      table.text('avatar_url').nullable()
      table.tinyint('role').notNullable().defaultTo(0)

      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).nullable()
      table.timestamp('deleted_at', { useTz: true }).nullable()

      table.unique(['email'], {
        indexName: 'users_active_email_unique',
        predicate: this.knex().whereNull('deleted_at'),
      })
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
