// Routes whose first path segment is a parameter or a regular expression can
// match anything, so they have no fixed prefix to compare with a frontend page.
const literalSegment = /^[A-Za-z0-9_-]+$/

/**
 * Get the fixed first path segment of a service route, or `undefined` when the
 * route starts with a parameter, or has a free-form `format`.
 *
 * @param {object} route The `route` property of a service class
 * @returns {string|undefined} The first path segment
 */
function getFirstSegment(route) {
  const { base = '', pattern } = route
  const [fromBase] = base.split('/')
  if (fromBase) {
    return fromBase
  }
  if (typeof pattern !== 'string') {
    return undefined
  }
  const [fromPattern] = pattern.split('/')
  return literalSegment.test(fromPattern) ? fromPattern : undefined
}

/**
 * Collect the first path segment of every route that badge services serve,
 * together with the services that serve it.
 *
 * @param {Function[]} serviceClasses Service classes, as returned by `loadServiceClasses()`
 * @returns {Map<string, string[]>} First path segments mapped to service names
 */
function getBadgeRoutes(serviceClasses) {
  const routes = new Map()
  for (const serviceClass of serviceClasses) {
    const segment = getFirstSegment(serviceClass.route)
    if (segment === undefined) {
      continue
    }
    if (!routes.has(segment)) {
      routes.set(segment, [])
    }
    routes.get(segment).push(serviceClass.name)
  }
  return routes
}

export { getFirstSegment, getBadgeRoutes }
