import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'

test.group('Sign up', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('a visitor creates an account and lands on the dashboard', async ({ visit, route }) => {
    const page = await visit(route('new_account.create'))
    await page.getByLabel('Email', { exact: true }).fill('Ada@Example.com')
    await page.getByLabel('Password', { exact: true }).fill('long-enough-password')
    await page.getByLabel('Confirm password', { exact: true }).fill('long-enough-password')
    await page.getByRole('button', { name: 'Create account', exact: true }).click()

    await page.assertPath('/dashboard')
  })

  test('the account keeps a lowercase email and no clear-text password', async ({
    visit,
    route,
    db,
  }) => {
    const page = await visit(route('new_account.create'))
    await page.getByLabel('Email', { exact: true }).fill('Ada@Example.com')
    await page.getByLabel('Password', { exact: true }).fill('long-enough-password')
    await page.getByLabel('Confirm password', { exact: true }).fill('long-enough-password')
    await page.getByRole('button', { name: 'Create account', exact: true }).click()
    await page.assertPath('/dashboard')

    await db.assertHas('users', { email: 'ada@example.com' })
    await db.assertMissing('users', { password: 'long-enough-password' })
  })

  test('an email that differs only in case is taken', async ({ visit, route }) => {
    await User.create({ email: 'ada@example.com', password: 'another-password' })

    const page = await visit(route('new_account.create'))
    await page.getByLabel('Email', { exact: true }).fill('ADA@example.com')
    await page.getByLabel('Password', { exact: true }).fill('long-enough-password')
    await page.getByLabel('Confirm password', { exact: true }).fill('long-enough-password')
    await page.getByRole('button', { name: 'Create account', exact: true }).click()

    await page.assertVisible(page.getByText('The email has already been taken', { exact: true }))
  })
})
