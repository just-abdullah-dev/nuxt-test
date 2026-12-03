import { addNote } from '../utils/db.js'

export default defineEventHandler(async (event) => {
  const payload = await readBody(event)
  return addNote(payload?.author, payload?.body)
})
