import type { ApplicationService } from '@adonisjs/core/types'
import { ForDoingSomething } from '#ports/for_doing_something'
import { ForStoringUsers } from '#ports/for_storing_users'

export default class AppProvider {
  constructor(protected app: ApplicationService) {}

  /**
   * Register bindings to the container
   */
  register() {
    this.app.container.bind(ForStoringUsers, async () => {
      const { default: LucidUserStore } = await import('#adapters/driven/lucid_user_repository')
      return new LucidUserStore()
    })
    this.app.container.bind(ForDoingSomething, async (resolver) => {
      const { default: AuthService } = await import('#services/auth_service')
      return resolver.make(AuthService)
    })
  }

  /**
   * The container bindings have booted
   */
  async boot() {}

  /**
   * The application has been booted
   */
  async start() {}

  /**
   * The process has been started
   */
  async ready() {}

  /**
   * Preparing to shutdown the app
   */
  async shutdown() {}
}
