import { configApp } from '@adonisjs/eslint-config'
import { react } from '@adonisjs/eslint-config/react'
import { astGrep } from '@adonisjs/eslint-ast-grep'

export default configApp(...astGrep('@adonisplus/flow/rules'), ...react, {
  languageOptions: {
    parserOptions: {
      projectService: {
        EXPERIMENTAL_backend: 'tsrs', // or 'tsgo'
      },
    },
  },
})
