import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { Scrypt } from '@adonisjs/core/hash/drivers/scrypt'
import db from '@adonisjs/lucid/services/db'
import User from '#models/user'
import HashPlainTextPasswords from '#database/migrations/1798626604873_hash_plain_text_passwords'

test.group('Session', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('a member signs in with the email in any case', async ({ visit, route }) => {
    await User.create({
      email: 'ada@example.com',
      password: 'long-enough-password',
    })

    const page = await visit(route('session.create'))
    await page.getByLabel('Email', { exact: true }).fill('Ada@Example.com')
    await page.getByLabel('Password', { exact: true }).fill('long-enough-password')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()

    await page.assertPath('/dashboard')
  })

  test('sign-in with {title} shows one error')
    .with([
      { title: 'a wrong password', email: 'ada@example.com', password: 'wrong-password' },
      { title: 'an unknown email', email: 'bob@example.com', password: 'long-enough-password' },
    ])
    .run(async ({ visit, route }, row) => {
      await User.create({
        email: 'ada@example.com',
        password: 'long-enough-password',
      })

      const page = await visit(route('session.create'))
      await page.getByLabel('Email', { exact: true }).fill(row.email)
      await page.getByLabel('Password', { exact: true }).fill(row.password)
      await page.getByRole('button', { name: 'Sign in', exact: true }).click()

      await page.assertVisible(page.getByText('Invalid user credentials', { exact: true }))
    })

  test('a member signs out and lands on the home page', async ({
    visit,
    route,
    browserContext,
  }) => {
    const user = await User.create({
      email: 'ada@example.com',
      password: 'long-enough-password',
    })
    await browserContext.loginAs(user)

    const page = await visit(route('dashboard'))
    await page.getByRole('button', { name: 'Log out', exact: true }).click()

    await page.assertPath('/')
  })

  test('a member with an outdated hash signs in again after the rehash', async ({
    visit,
    route,
  }) => {
    const user = await User.create({ email: 'ada@example.com', password: 'long-enough-password' })
    const outdatedHash = await new Scrypt({ cost: 2048 }).make('long-enough-password')
    await db.from('users').where('id', user.id).update({ password: outdatedHash })

    const page = await visit(route('session.create'))
    await page.getByLabel('Email', { exact: true }).fill('ada@example.com')
    await page.getByLabel('Password', { exact: true }).fill('long-enough-password')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await page.assertPath('/dashboard')
    await page.getByRole('button', { name: 'Log out', exact: true }).click()
    await page.assertPath('/')

    const secondPage = await visit(route('session.create'))
    await secondPage.getByLabel('Email', { exact: true }).fill('ada@example.com')
    await secondPage.getByLabel('Password', { exact: true }).fill('long-enough-password')
    await secondPage.getByRole('button', { name: 'Sign in', exact: true }).click()

    await secondPage.assertPath('/dashboard')
  })

  test('a member with a clear-text password signs in after the migration', async ({
    visit,
    route,
  }) => {
    const user = await User.create({ email: 'ada@example.com', password: 'long-enough-password' })
    await db.from('users').where('id', user.id).update({ password: 'long-enough-password' })

    await new HashPlainTextPasswords(db.connection(), 'hash_plain_text_passwords').execUp()

    const page = await visit(route('session.create'))
    await page.getByLabel('Email', { exact: true }).fill('ada@example.com')
    await page.getByLabel('Password', { exact: true }).fill('long-enough-password')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()

    await page.assertPath('/dashboard')
  })
})
