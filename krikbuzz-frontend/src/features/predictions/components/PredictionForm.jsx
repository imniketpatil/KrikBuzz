const predictionBuckets = ['0-5', '6-10', '11+']

function PredictionForm({ selectedBucket, onBucketChange, onSubmit, disabled, isSubmitting }) {
  function handleSubmit(event) {
    event.preventDefault()
    if (!selectedBucket || disabled || isSubmitting) return
    onSubmit(selectedBucket)
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={disabled || isSubmitting}>
        <legend className="text-sm font-semibold text-emerald-50/75">How many runs will be scored in this over?</legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {predictionBuckets.map((bucket) => (
            <label key={bucket} className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-sm font-semibold transition ${selectedBucket === bucket ? 'border-lime-200/35 bg-lime-200/[0.09] text-lime-100' : 'border-white/[0.08] bg-[#091611] text-emerald-50/60 hover:border-white/15'} ${disabled || isSubmitting ? 'cursor-not-allowed opacity-50' : ''}`}>
              <input
                type="radio"
                name="prediction-bucket"
                value={bucket}
                checked={selectedBucket === bucket}
                onChange={() => onBucketChange(bucket)}
                className="sr-only"
              />
              {bucket}
            </label>
          ))}
        </div>
      </fieldset>
      <button
        type="submit"
        disabled={disabled || isSubmitting || !selectedBucket}
        className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl bg-lime-300 px-4 text-sm font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isSubmitting ? 'Submitting…' : 'Submit prediction'}
      </button>
    </form>
  )
}

export default PredictionForm
