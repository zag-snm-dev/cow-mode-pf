import { CowImage } from '@/shared/components/CowImage'
import { TOP_COPY } from '../content'

/** 見出し(h1)・キャッチコピー・牛キャラ。lg 以上は左に文字・右に牛、それより狭いときは牛を上にして中央揃え */
export function Hero() {
  return (
    <section className="grid items-center gap-8 lg:grid-cols-2">
      <div className="space-y-4 text-center lg:text-left">
        <h1 className="lg:text-5xl">{TOP_COPY.heading}</h1>
        <p className="text-lg md:text-xl">{TOP_COPY.catchCopy}</p>
      </div>
      {/* 文字を先に置き(読み上げの順)、見た目だけ、狭いときは牛を上にする */}
      {/* ラッパーを牛と同じ幅にし、光が横いっぱいに伸びないようにする */}
      <div className="relative isolate order-first mx-auto w-56 lg:order-last lg:w-80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/40 blur-3xl"
        />
        <CowImage pose="front" eager className="w-full" />
      </div>
    </section>
  )
}
