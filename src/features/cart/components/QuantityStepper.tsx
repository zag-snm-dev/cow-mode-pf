import { QUANTITY_MAX, QUANTITY_MIN } from '@/shared/constants'
import { CART_COPY } from '../content'

type QuantityStepperProps = {
  /** 商品名(ボタンの読み上げに使う) */
  name: string
  quantity: number
  onChange: (quantity: number) => void
  /** 決済の処理中など、すべて押せなくする */
  disabled?: boolean
}

// スマホでは 36px 四方、md 以上は 44px 四方
const buttonClass =
  'inline-flex size-9 items-center justify-center rounded-button border-2 border-gold text-lg font-bold md:size-11 md:text-xl text-gold transition-colors not-disabled:hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-50'

/**
 * 数量の増減(1〜99)。1のとき「−」、99のとき「+」は押せない(0個にしたいときは、削除を使う)。
 * ボタンは、商品名つきで読み上げ、数字の変化も読み上げる(aria-live)
 */
export function QuantityStepper({
  name,
  quantity,
  onChange,
  disabled = false,
}: QuantityStepperProps) {
  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        aria-label={CART_COPY.decreaseLabel(name)}
        disabled={disabled || quantity <= QUANTITY_MIN}
        onClick={() => onChange(quantity - 1)}
        className={buttonClass}
      >
        <span aria-hidden="true">−</span>
      </button>

      <span aria-live="polite" className="min-w-8 text-center text-base font-bold md:text-lg">
        <span aria-hidden="true">{quantity}</span>
        <span className="sr-only">{CART_COPY.quantitySpoken(name, quantity)}</span>
      </span>

      <button
        type="button"
        aria-label={CART_COPY.increaseLabel(name)}
        disabled={disabled || quantity >= QUANTITY_MAX}
        onClick={() => onChange(quantity + 1)}
        className={buttonClass}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  )
}
