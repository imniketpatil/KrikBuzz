import { useState } from 'react'
import { X } from 'lucide-react'
import { getTeamErrorMessage } from '../services/teamService.js'

function CreateTeamModal({ isSubmitting, error, onClose, onSubmit }) {
  const [name, setName] = useState('')
  const [shortName, setShortName] = useState('')
  const [country, setCountry] = useState('')
  const [validationError, setValidationError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const teamName = name.trim()
    const teamShortName = shortName.trim()
    const teamCountry = country.trim()
    if (!teamName || !teamShortName || !teamCountry) {
      setValidationError('Team name, short name, and country are required.')
      return
    }
    if (teamShortName.length > 10) {
      setValidationError('Short name must be 10 characters or fewer.')
      return
    }

    setValidationError('')
    onSubmit({ name: teamName, shortName: teamShortName, country: teamCountry })
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSubmitting) onClose() }}>
      <section className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#0b1a15] shadow-2xl shadow-black/40" role="dialog" aria-modal="true" aria-labelledby="create-team-title">
        <div className="flex items-start justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">Team directory</p><h2 id="create-team-title" className="mt-1 text-lg font-semibold text-white">Create team</h2></div>
          <button type="button" onClick={onClose} disabled={isSubmitting} className="grid size-9 place-items-center rounded-lg text-emerald-50/50 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-40" aria-label="Close create team dialog"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6" noValidate>
          <TextField label="Team name" value={name} onChange={setName} placeholder="Enter team name" maxLength={120} />
          <TextField label="Short name" value={shortName} onChange={setShortName} placeholder="Up to 10 characters" maxLength={10} />
          <TextField label="Country" value={country} onChange={setCountry} placeholder="Enter country" maxLength={100} />
          {(validationError || error) && <p role="alert" className="rounded-xl border border-rose-200/15 bg-rose-200/[0.04] px-3.5 py-3 text-xs leading-5 text-rose-100/80">{validationError || getTeamErrorMessage(error, 'Team could not be created.')}</p>}
          <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="h-10 rounded-xl border border-white/10 px-4 text-sm font-semibold text-emerald-50/65 transition hover:border-white/20 hover:text-white disabled:opacity-40">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="h-10 rounded-xl bg-lime-300 px-4 text-sm font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-wait disabled:opacity-60">{isSubmitting ? 'Creating…' : 'Create team'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

function TextField({ label, value, onChange, placeholder, maxLength }) {
  return (
    <label className="block text-xs font-medium text-emerald-50/65">
      {label} <span className="text-lime-300">*</span>
      <input required value={value} onChange={(event) => onChange(event.target.value)} maxLength={maxLength} className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#07130f] px-3.5 text-sm text-white outline-none placeholder:text-emerald-50/25 focus:border-lime-200/35" placeholder={placeholder} />
    </label>
  )
}

export default CreateTeamModal
