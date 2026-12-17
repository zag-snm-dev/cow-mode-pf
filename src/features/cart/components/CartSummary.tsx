import { useId, type ReactNode } from 'react'
import { Button } from '@/shared/components/Button'
import { formatYen } from '@/shared/money'
import { CART_COPY } from '../content'

type CartSummaryProps = {
  /** 数量の合計(行の数ではない) */
  totalQuantity: number
  totalYen: number
  /**
   * 使用カードの縮小表示。カードの機能(features/card)を、ここで参照しないよう、
   * 親(ページ)から受け取る
   */
  cardPreview: ReactNode
  /** 決済ボタンを押したとき。なければ、押せない */
  onCheckout?: () => void
  /** 決済の処理中:ボタンを押せなくして、「決済中…」にする */
  isCheckingOut?: boolean
  /** 決済に失敗したときの、画面に出す文言 */
  checkoutError?: string | null
}

/** お支払い:点数・合計・利用上限(∞)・使用カード・決済ボタン(処理中・エラーつき) */
export function CartSummary({
  totalQuantity,
  totalYen,
  cardPreview,
  onCheckout,
  isCheckingOut = false,
  checkoutError = null,
}: CartSummaryProps) {
  const headingId = useId()

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={isCheckingOut}
      className="space-y-4 rounded-card border border-gold/40 bg-surface p-4"
    >
      <h2 id={headingId}>{CART_COPY.summaryHeading}</h2>

      <dl className="space-y-2 px-2">
        <div className="flex items-baseline justify-between gap-4">
          <dt>{CART_COPY.totalQuantityLabel}</dt>
          <dd>{CART_COPY.quantityText(totalQuantity)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt>{CART_COPY.totalYenLabel}</dt>
          <dd className="text-xl font-bold text-gold">{formatYen(totalYen)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt>{CART_COPY.limitLabel}</dt>
          <dd>
            <span aria-hidden="true">{CART_COPY.limitSymbol}</span>
            <span className="sr-only">{CART_COPY.limitSpoken}</span>
          </dd>
        </div>
      </dl>

      <div className="flex items-center justify-between gap-4 pl-2">
        <p>{CART_COPY.cardLabel}</p>
        <div className="shrink-0">{cardPreview}</div>
      </div>

      {checkoutError !== null && (
        <p role="alert" className="rounded-card border border-pink p-3 text-pink">
          {checkoutError}
        </p>
      )}

      {/* 読み上げの領域は、処理中でないときも置いておく(あとから入った文言が、読み上げられるように) */}
      <p role="status" className="sr-only">
        {isCheckingOut ? CART_COPY.checkoutProcessingStatus : ''}
      </p>

      {/* 幅は広い画面でも max-w-xs まで(それ以上は横に伸ばさず、中央に置く) */}
      <div className="flex justify-center">
        <Button
          className="w-full max-w-xs"
          disabled={onCheckout === undefined || isCheckingOut}
          onClick={onCheckout}
        >
          {isCheckingOut ? CART_COPY.checkoutProcessing : CART_COPY.checkout}
        </Button>
      </div>
    </section>
  )
}
