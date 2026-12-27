import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import AuthField from './AuthField.jsx'

function PasswordField(props) {
  const [visible, setVisible] = useState(false)

  return (
    <AuthField
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={(
        <button type="button" onClick={() => setVisible((value) => !value)} aria-label={visible ? 'Hide password' : 'Show password'} className="rounded-md p-1 text-emerald-50/45 transition hover:text-white">
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      )}
    />
  )
}

export default PasswordField
