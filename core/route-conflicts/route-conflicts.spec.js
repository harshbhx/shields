import { expect } from 'chai'
import { loadServiceClasses } from '../base-service/loader.js'
import { getBadgeRoutes } from './badge-routes.js'
import { getFrontendRoutes } from './frontend-routes.js'

// The frontend and the badge server share one URL namespace. A new page in
// `frontend/` or a new service whose route starts with the same segment would
// make one of them unreachable, so this test fails for either change.
describe('Frontend and badge routes', function () {
  it('do not share a first path segment', async function () {
    const badgeRoutes = getBadgeRoutes(await loadServiceClasses())
    const conflicts = getFrontendRoutes()
      .filter(route => badgeRoutes.has(route))
      .map(
        route =>
          `/${route} is served by the frontend and by ${badgeRoutes
            .get(route)
            .join(', ')}`,
      )
    expect(conflicts, conflicts.join('\n')).to.be.empty
  })
})
