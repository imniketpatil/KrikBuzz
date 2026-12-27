import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { queryClient } from './services/queryClient.js'
import { PushNotificationsProvider } from './features/notifications/hooks/usePushNotifications.js'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <PushNotificationsProvider>
          <App />
        </PushNotificationsProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
