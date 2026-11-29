import { Link } from 'react-router-dom'
import { formatDate } from '../../utils/dateUtils'
import { formatMoney } from '../../utils/moneyUtils'
import StatusBadge from './StatusBadge'

/** A group in a list: its state and totals, all of it a link to the group. */
function GroupCard({ group }) {
    const { integrantCount } = group

    return (
        <Link
            to={`/groups/${group.id}`}
            className="flex h-full flex-col gap-2 rounded-lg border border-gray-300 p-4 transition-colors
                       hover:border-blue-600 hover:bg-blue-50"
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="min-w-0 break-words font-bold text-gray-900">{group.name}</h3>
                <StatusBadge isClosed={group.endDate !== null} />
            </div>
            <p className="line-clamp-2 flex-1 break-words text-sm text-gray-700">{group.description}</p>
            <p className="text-sm text-gray-800">
                {integrantCount} {integrantCount === 1 ? 'integrante' : 'integrantes'} · Total {formatMoney(group.totalExpenses, group.currency)}
            </p>
            <p className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-gray-600">Inicio: {formatDate(group.startDate)}</span>
                <span className="font-medium text-blue-700">Abrir grupo →</span>
            </p>
        </Link>
    )
}

export default GroupCard
