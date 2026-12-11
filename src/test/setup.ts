import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { server } from './msw/server'
import { resetStorageForTests } from '@/shared/storage/storage'

// モックにないリクエストは、黙って通さずエラーにする
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  server.resetHandlers()
  localStorage.clear()
  resetStorageForTests()
})

afterAll(() => server.close())
