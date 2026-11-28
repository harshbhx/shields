import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const defaultFrontendDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'frontend',
)

// Directories Docusaurus builds a route from when they exist: the docs plugin
// serves `docs/` at `/docs` and the blog plugin serves `blog/` at `/blog`.
const pluginDirs = ['docs', 'blog']

// Docusaurus puts its bundled JS and CSS under `/assets` in every build.
const generatedRoutes = ['assets']

function topLevelNames(dir) {
  if (!fs.existsSync(dir)) {
    return []
  }
  return fs.readdirSync(dir).map(name => name.replace(/\.[^.]+$/, ''))
}

function apiRouteBasePath(frontendDir) {
  // `docusaurus-preset-openapi` serves the badge catalogue from the
  // `routeBasePath` set in the Docusaurus config. The config can't be
  // imported here because it pulls in the whole Docusaurus toolchain.
  const configPath = path.join(frontendDir, 'docusaurus.config.cjs')
  if (!fs.existsSync(configPath)) {
    return []
  }
  const config = fs.readFileSync(configPath, 'utf8')
  const match = config.match(/routeBasePath:\s*['"]([^'"/]+)['"]/)
  return match ? [match[1]] : []
}

/**
 * Collect the first path segment of every URL the frontend serves, so a badge
 * route can be checked against them.
 *
 * @param {string} [frontendDir] Path to the `frontend` directory
 * @returns {string[]} Sorted, de-duplicated first path segments
 */
function getFrontendRoutes(frontendDir = defaultFrontendDir) {
  const pages = topLevelNames(path.join(frontendDir, 'src', 'pages')).filter(
    name => name !== 'index' && !name.endsWith('.module'),
  )
  const plugins = pluginDirs.filter(dir =>
    fs.existsSync(path.join(frontendDir, dir)),
  )
  const staticFiles = topLevelNames(path.join(frontendDir, 'static'))

  return [
    ...new Set([
      ...pages,
      ...plugins,
      ...apiRouteBasePath(frontendDir),
      ...staticFiles,
      ...generatedRoutes,
    ]),
  ].sort()
}

export { getFrontendRoutes }
