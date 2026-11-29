import { useRef } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useGroups } from '../../hooks/useGroups'
import { parsePageParam } from '../../utils/pageParam'
import Button from '../shared/Button'
import Card from '../shared/Card'
import ErrorMessage from '../shared/ErrorMessage'
import LoadingState from '../shared/LoadingState'
import Pagination from '../shared/Pagination'
import GroupCard from './GroupCard'

const hrefFor = page => (page === 1 ? '/' : `/?page=${page}`)

/** Every group, newest first, a page at a time. The page is part of the address (`?page=2`). */
function GroupList({ className = '' }) {
    const [searchParams] = useSearchParams()
    const page = parsePageParam(searchParams.get('page'))
    const { data, error, loading, retry } = useGroups(page - 1)
    const topRef = useRef(null)

    // An address past the last page (a bookmark, an edited URL) goes to the last one
    if (!loading && data && data.totalPages > 0 && page > data.totalPages) {
        return <Navigate to={hrefFor(data.totalPages)} replace />
    }

    return (
        // Takes the focus on page change: the new page is read, and scrolled to, from its start
        <div ref={topRef} tabIndex={-1} className={`rounded-lg ${className}`}>
            <Card
                title="Grupos"
                actions={data && (
                    <p className="text-sm text-gray-600">
                        {data.totalElements} {data.totalElements === 1 ? 'grupo' : 'grupos'}
                    </p>
                )}
            >
                {error ? (
                    <div className="space-y-3">
                        <ErrorMessage error={error} />
                        <Button onClick={retry}>Reintentar</Button>
                    </div>
                ) : !data ? (
                    <LoadingState label="Cargando grupos…" />
                ) : data.totalElements === 0 ? (
                    <p className="py-8 text-center text-sm text-gray-700">
                        Todavía no hay grupos. Creá el primero para empezar a dividir gastos.
                    </p>
                ) : (
                    <>
                        <ul aria-busy={loading} className={`grid gap-4 sm:grid-cols-2 ${loading ? 'opacity-60' : ''}`}>
                            {data.content.map(group => (
                                <li key={group.id}><GroupCard group={group} /></li>
                            ))}
                        </ul>
                        <Pagination
                            label="Páginas de grupos"
                            page={page}
                            totalPages={data.totalPages}
                            hrefFor={hrefFor}
                            onNavigate={() => topRef.current.focus()}
                        />
                    </>
                )}
            </Card>
        </div>
    )
}

export default GroupList
