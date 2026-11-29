import { beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import axios from 'axios'
import { createMockAdapter } from '../src/demo/mockAdapter.js'
import { resetDemoData } from '../src/demo/data/store.js'
import { parseApiError } from '../src/utils/errorParser.js'

// Same wiring as src/config/httpClient.js
const client = axios.create({ adapter: createMockAdapter({ minDelayMs: 0, maxDelayMs: 0 }) })
client.interceptors.response.use(response => response.data, error => Promise.reject(parseApiError(error)))

/** The request exactly as services/groupService.js makes it. */
const getGroups = page => client.get('/groups', { params: { page } })

const createGroups = async count => {
    for (let i = 1; i <= count; i++) {
        await client.post('/groups', { name: `Grupo ${i}`, description: '', currency: '$', startDate: '2026-05-01T00:00:00' })
    }
}

const ids = page => page.content.map(group => group.id)

beforeEach(() => resetDemoData())

describe('GET /groups', () => {
    it('lists the seeded groups, newest first, in a single page', async () => {
        const page = await getGroups(0)

        assert.deepEqual([page.page, page.size, page.totalElements, page.totalPages], [0, 10, 3, 1])
        assert.deepEqual(ids(page), [3, 2, 1])
    })

    it('describes each group like GET /groups/:id does', async () => {
        const { content } = await getGroups(0)

        for (const group of content) {
            assert.deepEqual(group, await client.get(`/groups/${group.id}`))
        }
    })

    it('includes the groups the visitor creates, 10 per page', async () => {
        await createGroups(18)   // 21 in total

        const [first, second, third] = await Promise.all([0, 1, 2].map(getGroups))

        assert.deepEqual([first.totalElements, first.totalPages], [21, 3])
        assert.deepEqual(ids(first), [21, 20, 19, 18, 17, 16, 15, 14, 13, 12])
        assert.deepEqual(ids(second), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2])
        assert.deepEqual(ids(third), [1])
    })

    it('answers an empty page past the end, keeping the totals', async () => {
        const page = await getGroups(7)

        assert.deepEqual([page.content, page.page, page.totalElements, page.totalPages], [[], 7, 3, 1])
    })

    it('reads a missing page as the first one and a negative one too', async () => {
        assert.equal((await client.get('/groups')).page, 0)
        assert.equal((await client.get('/groups?page=')).page, 0)
        assert.equal((await getGroups(-3)).page, 0)
    })

    it('takes the page from the URL as well as from params', async () => {
        await createGroups(8)

        assert.deepEqual(ids(await client.get('/groups?page=1')), [1])
    })

    it('answers 500 to a page that is not an integer, like the backend', async () => {
        for (const page of ['abc', '1.5', '3000000000']) {
            await assert.rejects(getGroups(page), { status: 500 }, `page: ${page}`)
        }
    })
})

describe('sample data', () => {
    it('has coherent dates: expenses fall between the start and the closing of their group', async () => {
        for (const id of [1, 2, 3]) {
            const summary = await client.get(`/groups/${id}`)
            for (const integrant of await client.get(`/groups/${id}/integrants`)) {
                for (const expense of await client.get(`/groups/${id}/expenses/${integrant.id}`)) {
                    assert.ok(expense.date >= summary.startDate, `${summary.name}: ${expense.description} starts before the group`)
                    if (summary.endDate) assert.ok(expense.date <= summary.endDate, `${summary.name}: ${expense.description} is after the closing`)
                }
            }
        }
    })
})
