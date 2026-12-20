import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { project } from './schemaTypes/project.js'
const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
if (!projectId) throw new Error('Configura SANITY_STUDIO_PROJECT_ID em cms/.env. Consulta cms/README.md.')
const sections = [
  { title: 'Websites', id: 'website' },
  { title: 'Logótipos', id: 'logo' },
  { title: 'Identidade visual', id: 'identity' },
]

export default defineConfig({
  name: 'v-graphiks', title: 'V.GRAPHIKS — Projetos', projectId, dataset,
  plugins: [structureTool({ structure: S => S.list().title('Conteúdo').items([
    S.listItem().title('Projetos').child(S.list().title('Projetos').items([
      S.listItem().title('Todos os projetos').child(S.documentList().title('Todos os projetos').filter('_type == "project" && !defined(migratedTo)')),
      ...sections.map(section => S.listItem().title(section.title).child(
        S.documentList().title(section.title).filter('_type == "project" && !defined(migratedTo) && projectType == $type').params({ type: section.id })
      )),
    ])),
  ]) })],
  schema: { types: [project] },
})
