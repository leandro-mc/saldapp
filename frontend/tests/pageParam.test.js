import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { parsePageParam } from '../src/utils/pageParam.js'

describe('parsePageParam', () => {
    it('reads a page number', () => {
        assert.equal(parsePageParam('1'), 1)
        assert.equal(parsePageParam('12'), 12)
    })

    it('falls back to the first page', () => {
        for (const value of [null, '', '0', '-2', '1.5', 'abc', '2x', ' 2']) {
            assert.equal(parsePageParam(value), 1, `value: ${JSON.stringify(value)}`)
        }
    })

    it('caps absurd numbers, which the API could not read', () => {
        assert.equal(parsePageParam('99999999999999999999'), 1_000_000)
    })
})
