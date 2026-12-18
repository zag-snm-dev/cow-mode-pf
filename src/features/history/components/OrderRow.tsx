import { useId, useState } from 'react'
import { ItemImage } from '@/shared/components/ItemImage'
import { formatDateTime } from '@/shared/date'
import { calcSubtotal, formatYen, sumQuantity } from '@/shared/money'
import type { Order } from '@/shared/storage/schema'
import { MYPAGE_COPY } from '../content'

type OrderRowProps = {
  order: Order
  /** 日時の時間帯(省くと、ブラウザの時間帯)。テストで、環境に左右されないようにする */
  timeZone?: string
}

/**
 * 決済履歴の1件。見出し(h3)の中のボタンで、開閉する(aria-expanded)。
 * 開くと、決済した時点の商品(画像・名前・単価 × 数量・小計)を見られる(単価 × 数量・小計は下に固定)。
 * 中身は、閉じているときも、hidden で置いておく(aria-controls が、いつも本物の要素を指す)
 */
export function OrderRow({ order, timeZone }: OrderRowProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  return (
    <li className="rounded-card border border-gold/40 bg-surface">
      <h3 className="font-sans text-base text-ivory">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((current) => !current)}
          className="flex min-h-11 w-full items-center gap-3 rounded-card px-4 py-3 text-left"
        >
          <span
            aria-hidden="true"
            className={`text-gold transition-transform ${open ? 'rotate-90' : ''}`}
          >
            ▶
          </span>
          {/* スマホは、日時と合計を縦並び。md 以上は、左に日時・右に合計 */}
          <span className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-3">
            <span className="font-bold">{formatDateTime(order.paidAt, timeZone)}</span>
            <span className="font-bold text-gold md:text-right">
              {MYPAGE_COPY.orderSummary(order.totalYen, sumQuantity(order.items))}
            </span>
          </span>
        </button>
      </h3>

      <div id={panelId} hidden={!open} className="border-t border-gold/30 px-4">
        <ul role="list" className="divide-y divide-gold/20">
          {order.items.map((item) => (
            <li key={item.productId} className="flex gap-3 py-3">
              <ItemImage src={item.imageUrl} className="size-16 shrink-0" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                {/* 最大3行。高さは、名前の長さに合わせる */}
                <p className="line-clamp-3 font-bold wrap-break-words">{item.name}</p>
                {/* 単価 × 数量と小計は、いつも一番下に固定。スマホは縦並び、md 以上は左右に */}
                <div className="mt-auto flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-4">
                  <p className="text-ivory/90">
                    {MYPAGE_COPY.unitTimes(item.priceYen, item.quantity)}
                  </p>
                  <p className="font-bold text-gold">{formatYen(calcSubtotal(item))}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}
