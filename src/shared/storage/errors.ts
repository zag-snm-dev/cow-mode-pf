import { STORAGE_QUOTA_MESSAGE } from '@/shared/constants'

/** インスタンス名をStorageQuotaErrorにしたlocalStorageの容量超過エラー */
export class StorageQuotaError extends Error {
  constructor(options?: ErrorOptions) {
    super(STORAGE_QUOTA_MESSAGE, options)
    this.name = 'StorageQuotaError'
  }
}

/** StorageQuotaErrorかどうか(ブラウザごとに名前やコードが違う) */
export function isQuotaExceededError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' ||
      error.name === 'NS_ERROR_DOM_QUOTA_REACHED' || // 古い Firefox
      error.code === 22 ||
      error.code === 1014)
  )
}
