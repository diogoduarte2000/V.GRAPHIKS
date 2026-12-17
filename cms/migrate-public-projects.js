import { readFile } from 'node:fs/promises'
import { getCliClient } from 'sanity/cli'

// Periods create document namespaces that anonymous readers cannot access.
// Preserve the original documents in place and create public root IDs.
const client = getCliClient({ apiVersion: '2025-02-19' })
const forest = JSON.parse(await readFile(new URL('./forest-project.json', import.meta.url), 'utf8'))
const documents = await client.fetch('*[_type == "project" && !defined(migratedTo) && _id in path("project.**")]')
if (!documents.length) {
  console.log('No legacy project documents to migrate.')
} else {
  let transaction = client.transaction()
  for (const source of documents) {
    const { _rev, _createdAt, _updatedAt, ...document } = source
    const isForest = document.slug?.current === 'bosque'
    const published = isForest ? { ...document, ...forest } : { ...document, _id: document._id.replace('project.', 'project-') }
    transaction = transaction.createIfNotExists(published)
      .patch(document._id, { set: { migratedTo: published._id } })
  }
  await transaction.commit()
  console.log(`Migrated ${documents.length} projects. Original content retained as archives.`)
}
