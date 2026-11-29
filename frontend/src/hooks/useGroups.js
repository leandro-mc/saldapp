import { useCallback, useEffect, useState } from 'react'
import { getGroups } from '../services/groupService'

/**
 * One page of the group list. While another page loads, `data` keeps the one on screen, so the
 * list doesn't collapse into a loader on every page change.
 *
 * @param {number} page  Zero-based
 */
export function useGroups(page) {
    const [attempt, setAttempt] = useState(0)
    const [result, setResult] = useState({ key: null, data: null, error: null })
    const key = `${page}:${attempt}`

    useEffect(() => {
        let isCurrent = true    // a slow answer for a page already left must not replace the new one
        getGroups(page).then(
            data => { if (isCurrent) setResult({ key, data, error: null }) },
            error => { if (isCurrent) setResult({ key, data: null, error }) }
        )
        return () => { isCurrent = false }
    }, [page, key])

    const retry = useCallback(() => setAttempt(previous => previous + 1), [])
    const loading = result.key !== key

    return { data: result.data, error: loading ? null : result.error, loading, retry }
}
