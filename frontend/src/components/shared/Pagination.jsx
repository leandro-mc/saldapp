import { Link } from 'react-router-dom'
import { buttonClassName } from './buttonStyles'

/** A step to another page: a link, or inert text at either end of the list. */
function Step({ to, onClick, children }) {
    if (!to) {
        return (
            <span aria-disabled="true" className={`${buttonClassName('secondary', 'sm')} cursor-not-allowed opacity-50`}>
                {children}
            </span>
        )
    }
    return <Link to={to} onClick={onClick} className={buttonClassName('secondary', 'sm')}>{children}</Link>
}

/**
 * Previous / next navigation of a paged list. Renders nothing when everything fits in one page.
 *
 * @param {Object} props
 * @param {number} props.page                  Current page, starting at 1
 * @param {number} props.totalPages
 * @param {(page: number) => string} props.hrefFor  Address of a page
 * @param {() => void} [props.onNavigate]
 */
function Pagination({ page, totalPages, hrefFor, onNavigate, label }) {
    if (totalPages <= 1) return null

    return (
        <nav aria-label={label} className="mt-4 flex items-center justify-between gap-3">
            <Step to={page > 1 ? hrefFor(page - 1) : null} onClick={onNavigate}>← Anterior</Step>
            <p className="text-sm text-gray-700">Página {page} de {totalPages}</p>
            <Step to={page < totalPages ? hrefFor(page + 1) : null} onClick={onNavigate}>Siguiente →</Step>
        </nav>
    )
}

export default Pagination
