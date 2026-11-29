import { nextId } from '../data/store.js'
import { toLocalDateTime } from '../domain/dates.js'
import { serverError } from './errors.js'
import { parseLong } from './longs.js'
import { findGroup, findOpenGroup } from './queries.js'
import { created, ok, toGroupResponse } from './responses.js'
import { validateCreateGroup, validateUpdateGroup } from './validation.js'

const PAGE_SIZE = 10

/**
 * The page a `page` query value asks for: missing means the first one, negative too, and anything
 * Spring can't convert to an int ends in the backend's catch-all 500.
 */
function parsePage(value) {
    if (value === undefined || value === '') return 0
    const page = parseLong(value)
    if (page === null || page < -(2 ** 31) || page >= 2 ** 31) throw serverError()
    return Math.max(Number(page), 0)
}

/** GET /groups: every group, newest first. */
function listGroups({ state, query }) {
    const page = parsePage(query.page)
    const newestFirst = [...state.groups].sort((a, b) => b.id - a.id)

    return ok({
        content: newestFirst.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(group => toGroupResponse(state, group)),
        page,
        size: PAGE_SIZE,
        totalElements: newestFirst.length,
        totalPages: Math.ceil(newestFirst.length / PAGE_SIZE),
    })
}

/** POST /groups */
function createGroup({ state, body }) {
    const data = validateCreateGroup(body)

    const group = { id: nextId(state, 'groups'), ...data, endDate: null }
    state.groups.push(group)

    return created(toGroupResponse(state, group))
}

/** GET /groups/:groupId */
function getGroup({ state, params }) {
    return ok(toGroupResponse(state, findGroup(state, params.groupId)))
}

/** PATCH /groups/:groupId. Only name, description and currency change; the start date is fixed. */
function updateGroup({ state, params, body }) {
    const data = validateUpdateGroup(body)

    const group = findOpenGroup(state, params.groupId)
    Object.assign(group, data)

    return ok(toGroupResponse(state, group))
}

/** POST /groups/:groupId/close. A closed group is read-only from then on. */
function closeGroup({ state, params }) {
    const group = findOpenGroup(state, params.groupId)
    group.endDate = toLocalDateTime(new Date())

    return ok(toGroupResponse(state, group))
}

export const groupRoutes = [
    { method: 'GET', pattern: '/groups', handler: listGroups },
    { method: 'POST', pattern: '/groups', handler: createGroup },
    { method: 'GET', pattern: '/groups/:groupId', handler: getGroup },
    { method: 'PATCH', pattern: '/groups/:groupId', handler: updateGroup },
    { method: 'POST', pattern: '/groups/:groupId/close', handler: closeGroup },
]
