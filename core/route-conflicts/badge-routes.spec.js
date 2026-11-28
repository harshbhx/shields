import { expect } from 'chai'
import { loadServiceClasses } from '../base-service/loader.js'
import { getFirstSegment, getBadgeRoutes } from './badge-routes.js'

describe('getFirstSegment', function () {
  it('uses the first segment of the base', function () {
    expect(
      getFirstSegment({ base: 'npm/v', pattern: ':packageName' }),
    ).to.equal('npm')
  })

  it('uses a literal first segment of the pattern when the base is empty', function () {
    expect(getFirstSegment({ base: '', pattern: 'website' })).to.equal(
      'website',
    )
    expect(
      getFirstSegment({ base: '', pattern: 'static/:schemaVersion(v1)' }),
    ).to.equal('static')
  })

  it('returns undefined when the pattern starts with a parameter', function () {
    expect(getFirstSegment({ base: '', pattern: ':user/:repo' })).to.equal(
      undefined,
    )
  })

  it('returns undefined for a route with a free-form format', function () {
    expect(
      getFirstSegment({ base: '', format: '(?::|badge/)(.*)', capture: [] }),
    ).to.equal(undefined)
  })
})

describe('getBadgeRoutes', function () {
  it('groups service names by first segment', function () {
    const routes = getBadgeRoutes([
      { name: 'NpmVersion', route: { base: 'npm/v', pattern: ':name' } },
      { name: 'NpmLicense', route: { base: 'npm/l', pattern: ':name' } },
      { name: 'Anything', route: { base: '', pattern: ':a/:b' } },
    ])
    expect([...routes.entries()]).to.deep.equal([
      ['npm', ['NpmVersion', 'NpmLicense']],
    ])
  })

  it('finds the routes of the real services', async function () {
    const routes = getBadgeRoutes(await loadServiceClasses())
    expect(routes.get('github')).to.be.an('array').that.is.not.empty
    expect(routes.get('endpoint')).to.include('Endpoint')
  })
})
