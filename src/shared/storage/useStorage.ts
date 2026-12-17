import { useSyncExternalStore } from 'react'
import { load, subscribe } from './storage'
import type { StorageName, StorageValue } from './schema'

/**
 * 保存の内容を読む。自分のタブと他のタブの変更で、自動で再描画される。
 * load はキャッシュを返すので、変更がない限り、同じオブジェクトになる
 */
export function useStorage<N extends StorageName>(name: N): StorageValue<N> {
  // useSyncExternalStoreとは、外部の状態を React コンポーネントで安全に購読するためのフック
  // 第一引数に購読関数、第二引数に現在の状態を返す関数を渡す
  // これにより、外部の状態が変化したときにコンポーネントが再描画される
  return useSyncExternalStore(subscribe, () => load(name))
}
