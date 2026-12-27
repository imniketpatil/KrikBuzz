function AuthField({ id, label, type = 'text', value, onChange, placeholder, autoComplete, error, trailing, maxLength }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-emerald-50/85">{label}</label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-12 w-full rounded-xl border border-white/[0.11] bg-[#08130f] px-4 text-sm text-white outline-none transition placeholder:text-emerald-50/25 focus:border-lime-300/70 focus:ring-2 focus:ring-lime-300/10 aria-[invalid=true]:border-rose-400/60"
        />
        {trailing && <div className="absolute inset-y-0 right-3 flex items-center">{trailing}</div>}
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-rose-300">{error}</p>}
    </div>
  )
}

export default AuthField
