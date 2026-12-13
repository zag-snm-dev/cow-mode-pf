import { useId } from 'react'
import { Button } from '@/shared/components/Button'
import { PRODUCTS_COPY } from '../content'
import type { Product } from '../schema'
import { useProducts } from '../useProducts'
import { ProductGrid } from './ProductGrid'
import { ProductSkeleton } from './ProductSkeleton'

type ProductSectionProps = {
  /** 「カートに追加」を押したとき。なければ、ボタンは押せない */
  onAdd?: (product: Product) => void
}

/**
 * 商品一覧と、その状態の出し分け:
 * 読み込み中(動きのない枠)/ オフラインで待っている(つながると自動で読み込む)/
 * 最初の取得の失敗(エラーと再試行)/
 * 一覧 + 「もっと見る」/ 続きの失敗(表示済みの商品は残し、メッセージを足す)
 */
export function ProductSection({ onAdd }: ProductSectionProps) {
  const query = useProducts()
  const headingId = useId()
  // オフラインのあいだ、TanStack Query は取得を止めて待つ(失敗にはしない)。つながると自動で再開する
  const isWaitingOnline = query.isPending && query.fetchStatus === 'paused'
  const isLoading = query.isPending && !isWaitingOnline

  function handleMore() {
    // 読み込み中・オフラインで待っている間の押し直しは、無視する(取得が、取り消されて、やり直しになるため)
    if (query.isFetchingNextPage || query.isPaused) return
    void query.fetchNextPage()
  }

  return (
    <section aria-labelledby={headingId} aria-busy={isLoading} className="space-y-6">
      <h2 id={headingId} className="sr-only">
        {PRODUCTS_COPY.heading}
      </h2>

      {isLoading && (
        <>
          <p role="status" className="sr-only">
            {PRODUCTS_COPY.loading}
          </p>
          <ProductSkeleton />
        </>
      )}

      {isWaitingOnline && (
        <p
          role="status"
          className="mx-auto max-w-md rounded-card border border-gold/20 p-4 text-center"
        >
          {PRODUCTS_COPY.offline}
        </p>
      )}

      {query.isError && query.data === undefined && (
        <div
          role="alert"
          className="mx-auto max-w-md space-y-3 rounded-card border border-pink p-4 text-center"
        >
          <p>{PRODUCTS_COPY.loadError}</p>
          <Button
            variant="secondary"
            onClick={() => {
              void query.refetch()
            }}
          >
            {PRODUCTS_COPY.retry}
          </Button>
        </div>
      )}

      {query.data !== undefined && (
        <>
          <ProductGrid products={query.data} onAdd={onAdd} />

          {query.isFetchNextPageError && (
            <p role="alert" className="text-center text-pink">
              {PRODUCTS_COPY.moreError}
            </p>
          )}

          {/* 続きの取得(や裏での取り直し)が、オフラインで止まっている。つながると自動で再開する */}
          {query.isPaused && (
            <p role="status" className="text-center">
              {PRODUCTS_COPY.offline}
            </p>
          )}

          {query.isFetchingNextPage && (
            <p role="status" className="sr-only">
              {PRODUCTS_COPY.loadingMoreStatus}
            </p>
          )}

          {/* 取得できる商品がなくなったら、非表示。続きの失敗のあとは、再試行の役目をする */}
          {query.hasNextPage && (
            <div className="flex justify-center">
              <Button
                variant="secondary"
                // disabled にするとフォーカスが外れるので、aria-disabled と、押し直しの無視で止める
                aria-disabled={query.isFetchingNextPage || query.isPaused}
                className={query.isFetchingNextPage ? 'cursor-wait opacity-60' : ''}
                onClick={handleMore}
              >
                {query.isFetchingNextPage ? PRODUCTS_COPY.loadingMore : PRODUCTS_COPY.more}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
