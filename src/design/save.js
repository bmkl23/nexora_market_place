import { designsApi } from '../api/client'
import { describeDesign } from './build'

// Option A (works with today's API): the server accepts only a text description, so the answers are turned into a
// precise one. Option B: once the backend accepts a ready design, build the config JSON from the answers here and
// send that instead; nothing else in the wizard changes.
export const saveDesign = (answers) => designsApi.create(describeDesign(answers))
