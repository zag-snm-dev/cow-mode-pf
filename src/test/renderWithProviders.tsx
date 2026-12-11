import type { ReactElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

type Options = {
  route?: string
}

// uiをQueryClientProviderとMemoryRouterで囲み、クエリキャッシュやルーティング文脈（useNavigate、useParams、Link など）が動く状態で描画する
export function renderWithProviders(ui: ReactElement, { route = '/' }: Options = {}) {
  // テストごとに新しい QueryClient を作り、キャッシュを持ち越さない
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </QueryClientProvider>,
    ),
  }
}
