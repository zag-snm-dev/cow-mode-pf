import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { AppProviders } from './providers'
import { routes } from './router'

// ルーターは、React の外で、1回だけ作る。再レンダリング時に毎回作らないようにするため。
const router = createBrowserRouter(routes)

export function App() {
  // AppProviders で QueryClient を共有しつつ、ルーターを提供する
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  )
}
