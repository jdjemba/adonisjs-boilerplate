import { type SchemaRules } from '@adonisjs/lucid/types/schema_generator'

export default {
  baseModel: { name: 'AppModel', source: '#models/app_model' },
} satisfies SchemaRules
