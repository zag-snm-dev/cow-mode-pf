import { Button } from '@/shared/components/Button'
import { ItemImage } from '@/shared/components/ItemImage'
import { calcSubtotal, formatYen } from '@/shared/money'
import type { CartItem } from '@/shared/storage/schema'
import { CART_COPY } from '../content'
import { QuantityStepper } from './QuantityStepper'

type CartItemRowProps = {
  item: CartItem
  onChangeQuantity: (productId: number, quantity: number) => void
  onRemove: (item: CartItem) => void
  /** 決済の処理中など、数量の変更と削除を、できなくする */
  disabled?: boolean
}

/** カートの1行:画像・名前(2行分の高さを常にとる・最大3行)・数量の増減・削除・単価・小計(単価と小計は下に固定)。親の <ul> の中の <li> */
export function CartItemRow({
  item,
  onChangeQuantity,
  onRemove,
  disabled = false,
}: CartItemRowProps) {
  return (
    <li className="flex gap-4 py-4">
      <ItemImage src={item.imageUrl} className="size-20 shrink-0 md:size-24" />

      {/* 上:名前(横幅いっぱい)。中:左に数量の増減・右に削除。下(固定):左に単価・右に小計 */}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <h2 className="line-clamp-3 min-h-12 min-w-0 font-sans text-base leading-6 font-bold wrap-break-words text-ivory">
          {item.name}
        </h2>

        <div className="flex items-center justify-between gap-3">
          <QuantityStepper
            name={item.name}
            quantity={item.quantity}
            disabled={disabled}
            onChange={(quantity) => onChangeQuantity(item.productId, quantity)}
          />
          <Button
            variant="secondary"
            // スマホでは、ひと回り小さく(md 以上は Button の標準の大きさ)
            className="shrink-0 max-md:min-h-9 max-md:px-4 max-md:text-sm"
            disabled={disabled}
            aria-label={CART_COPY.removeLabel(item.name)}
            onClick={() => onRemove(item)}
          >
            {CART_COPY.remove}
          </Button>
        </div>

        <div className="mt-auto flex items-baseline justify-between gap-4">
          <p className="text-ivory/90">
            <span className="sr-only">{CART_COPY.unitPriceLabel}</span>
            {formatYen(item.priceYen)}
          </p>
          <p className="font-bold text-gold">
            {`${CART_COPY.subtotalLabel} ${formatYen(calcSubtotal(item))}`}
          </p>
        </div>
      </div>
    </li>
  )
}
