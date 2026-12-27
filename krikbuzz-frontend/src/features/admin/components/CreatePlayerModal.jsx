import { useState } from 'react'
import { X } from 'lucide-react'
import { getPlayerErrorMessage } from '../services/playerService.js'

const playerRoles = ['BATSMAN', 'BOWLER', 'ALL_ROUNDER', 'WICKET_KEEPER']

function CreatePlayerModal({ isSubmitting, error, onClose, onSubmit }) {
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [canBowl, setCanBowl] = useState(null)
  const [validationError, setValidationError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setValidationError('Enter the player name.')
      return
    }
    if (!playerRoles.includes(role)) {
      setValidationError('Select a valid player role.')
      return
    }
    if (typeof canBowl !== 'boolean') {
      setValidationError('Choose whether this player can bowl.')
      return
    }

    setValidationError('')
    onSubmit({ name: trimmedName, role, canBowl })
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSubmitting) onClose() }}>
      <section className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#0b1a15] shadow-2xl shadow-black/40" role="dialog" aria-modal="true" aria-labelledby="create-player-title">
        <div className="flex items-start justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">Player directory</p>
            <h2 id="create-player-title" className="mt-1 text-lg font-semibold text-white">Create player</h2>
          </div>
          <button type="button" onClick={onClose} disabled={isSubmitting} className="grid size-9 place-items-center rounded-lg text-emerald-50/50 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-40" aria-label="Close create player dialog"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6" noValidate>
          <label className="block text-xs font-medium text-emerald-50/65">
            Player name <span className="text-lime-300">*</span>
            <input autoFocus value={name} onChange={(event) => setName(event.target.value)} maxLength={120} className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#07130f] px-3.5 text-sm text-white outline-none placeholder:text-emerald-50/25 focus:border-lime-200/35" placeholder="Enter full name" />
          </label>

          <label className="block text-xs font-medium text-emerald-50/65">
            Player role <span className="text-lime-300">*</span>
            <select value={role} onChange={(event) => setRole(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#07130f] px-3.5 text-sm text-white outline-none focus:border-lime-200/35">
              <option value="">Select a role</option>
              {playerRoles.map((playerRole) => <option key={playerRole} value={playerRole}>{playerRole.replaceAll('_', ' ')}</option>)}
            </select>
          </label>

          <fieldset>
            <legend className="text-xs font-medium text-emerald-50/65">Can bowl? <span className="text-lime-300">*</span></legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[{ value: true, label: 'Yes, can bowl' }, { value: false, label: 'No' }].map((option) => (
                <label key={String(option.value)} className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm transition ${canBowl === option.value ? 'border-lime-200/30 bg-lime-200/[0.07] text-lime-100' : 'border-white/[0.08] bg-[#07130f] text-emerald-50/55 hover:border-white/15'}`}>
                  <input type="radio" name="player-can-bowl" checked={canBowl === option.value} onChange={() => setCanBowl(option.value)} className="accent-lime-300" />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          {(validationError || error) && <p role="alert" className="rounded-xl border border-rose-200/15 bg-rose-200/[0.04] px-3.5 py-3 text-xs leading-5 text-rose-100/80">{validationError || getPlayerErrorMessage(error, 'Player could not be created.')}</p>}

          <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="h-10 rounded-xl border border-white/10 px-4 text-sm font-semibold text-emerald-50/65 transition hover:border-white/20 hover:text-white disabled:opacity-40">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="h-10 rounded-xl bg-lime-300 px-4 text-sm font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-wait disabled:opacity-60">{isSubmitting ? 'Creating…' : 'Create player'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default CreatePlayerModal
