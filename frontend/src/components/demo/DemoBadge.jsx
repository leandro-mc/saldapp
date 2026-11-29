import { useState } from 'react'
import { resetDemoData } from '../../demo/data/store.js'
import Button from '../shared/Button'
import ConfirmDialog from '../shared/ConfirmDialog'
import Modal from '../shared/Modal'
import { buttonClassName } from '../shared/buttonStyles'

const REPOSITORY_URL = 'https://github.com/leandro-mc/saldapp'

/**
 * A small "Demo" tag next to the app's name. It opens the explanation of demo mode, with the link
 * to the code and the way back to the original data.
 */
function DemoBadge() {
    const [dialog, setDialog] = useState(null)   // 'about' | 'reset' | null

    function handleReset() {
        resetDemoData()
        // A full load from the home page: hooks keep data in memory and the group on screen may no longer exist
        window.location.assign('/')
    }

    return (
        <>
            {/* The pill is small; the button around it is not, so it stays easy to tap */}
            <button
                type="button"
                aria-haspopup="dialog"
                aria-label="Demo: datos ficticios, más información"
                onClick={() => setDialog('about')}
                className="group -my-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded"
            >
                <span className="rounded-full border border-gray-300 px-2 py-0.5 text-xs text-gray-600
                                 transition-colors group-hover:border-gray-400 group-hover:text-gray-900">
                    Demo
                </span>
            </button>

            <Modal isOpen={dialog === 'about'} title="Modo demo" onClose={() => setDialog(null)}>
                <p className="text-gray-700">
                    Estás viendo datos ficticios: esta versión no tiene un servidor conectado (es un proyecto
                    de portafolio). Tus cambios se guardan solo en tu navegador.
                </p>
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button onClick={() => setDialog('reset')}>Restablecer datos</Button>
                    <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer" className={buttonClassName('primary')}>
                        Ver el código en GitHub
                    </a>
                </div>
            </Modal>

            <ConfirmDialog
                isOpen={dialog === 'reset'}
                title="Restablecer datos de demo"
                message="Se perderán tus cambios y volverás a los grupos de ejemplo."
                confirmLabel="Restablecer"
                onConfirm={handleReset}
                onCancel={() => setDialog(null)}
            />
        </>
    )
}

export default DemoBadge
