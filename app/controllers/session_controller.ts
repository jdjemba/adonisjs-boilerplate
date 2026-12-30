import { inject } from '@adonisjs/core'
import { errors } from '@adonisjs/auth'
import { ForDoingSomething } from '#ports/for_doing_something'
import { loginValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'

export default class SessionController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/login', {})
  }

  @inject()
  async store({ request, auth, response }: HttpContext, app: ForDoingSomething) {
    const { email, password } = await request.validateUsing(loginValidator)
    const user = await app.validateCredentials(email, password)

    if (!user) {
      throw new errors.E_INVALID_CREDENTIALS('Invalid user credentials')
    }

    await auth.use('web').login(user)
    response.redirect().toRoute('dashboard')
  }

  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    response.redirect().toPath('/')
  }
}
