import { BaseModel, beforeCreate } from '@adonisjs/lucid/orm'
import { monotonicFactory } from 'ulid'

const generateAppId = monotonicFactory()

export class AppModel extends BaseModel {
  @beforeCreate()
  static assignAppId(model: AppModel & { appId?: string }) {
    const modelConstructor = model.constructor as typeof BaseModel
    if (!modelConstructor.$hasColumn('appId')) {
      return
    }

    if (model.appId) {
      return
    }

    model.appId = generateAppId()
  }
}
