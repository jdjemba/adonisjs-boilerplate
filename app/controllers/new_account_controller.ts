import { inject } from '@adonisjs/core'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { ForDoingSomething } from '#ports/for_doing_something'

export default class NewAccountController {
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/signup', {})
  }

  @inject()
  async store({ request, response, auth }: HttpContext, app: ForDoingSomething) {
    const { firstName, lastName, email, password } = await request.validateUsing(signupValidator)
    const user = await app.signUp({ firstName, lastName, email, password })

    await auth.use('web').login(user)
    response.redirect().toRoute('dashboard')
  }
}
