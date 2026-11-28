import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { expect } from 'chai'
import { getFrontendRoutes } from './frontend-routes.js'

function write(root, relativePath, contents = '') {
  const file = path.join(root, relativePath)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, contents)
}

describe('getFrontendRoutes', function () {
  let frontendDir

  beforeEach(function () {
    frontendDir = fs.mkdtempSync(path.join(os.tmpdir(), 'shields-frontend-'))
  })

  afterEach(function () {
    fs.rmSync(frontendDir, { recursive: true, force: true })
  })

  it('returns pages, ignoring the index page and CSS modules', function () {
    write(frontendDir, 'src/pages/index.js')
    write(frontendDir, 'src/pages/index.module.css')
    write(frontendDir, 'src/pages/donate.md')
    write(frontendDir, 'src/pages/community.md')
    expect(getFrontendRoutes(frontendDir)).to.include.members([
      'community',
      'donate',
    ])
    expect(getFrontendRoutes(frontendDir)).not.to.include.members([
      'index',
      'index.module',
    ])
  })

  it('returns the docs and blog routes only when their directories exist', function () {
    write(frontendDir, 'docs/index.md')
    expect(getFrontendRoutes(frontendDir)).to.include('docs')
    expect(getFrontendRoutes(frontendDir)).not.to.include('blog')
  })

  it('returns the badge catalogue route from the Docusaurus config', function () {
    write(
      frontendDir,
      'docusaurus.config.cjs',
      "api: { path: 'categories', routeBasePath: 'badges' }",
    )
    expect(getFrontendRoutes(frontendDir)).to.include('badges')
  })

  it('returns files served from the static directory', function () {
    write(frontendDir, 'static/img/logo.png')
    write(frontendDir, 'static/robots.txt')
    expect(getFrontendRoutes(frontendDir)).to.include.members(['img', 'robots'])
  })

  it('does not repeat a route and always includes the generated assets route', function () {
    write(frontendDir, 'src/pages/docs.md')
    write(frontendDir, 'docs/index.md')
    const routes = getFrontendRoutes(frontendDir)
    expect(routes.filter(route => route === 'docs')).to.have.lengthOf(1)
    expect(routes).to.include('assets')
  })

  it('finds the routes of the real frontend', function () {
    expect(getFrontendRoutes()).to.include.members([
      'badges',
      'blog',
      'community',
      'docs',
      'donate',
      'img',
      'privacy',
    ])
  })
})
