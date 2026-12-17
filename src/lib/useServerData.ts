// サーバーからデータを取る、ただ1つの入口。ページとコンポーネントは fetch を直接呼ばず、これを使う。
import { useEffect, useState } from 'react';

/**
 * key が変わるたびに load(key) を呼び直す。読み込み中は null。
 * load には、毎回同じ関数（モジュールで定義したもの）を渡す。描画のたびに作る関数を渡すと、取り直しが止まらない。
 * 前の key の応答が後から届いても捨てる（顧客を移った後に、前の顧客の注文で上書きしない）。
 */
export function useServerData<T>(key: string, load: (key: string) => Promise<T>): T | null {
  const [loaded, setLoaded] = useState<{ key: string; value: T } | null>(null);
  useEffect(() => {
    let current = true;
    load(key).then((value) => {
      if (current) setLoaded({ key, value });
    });
    return () => {
      current = false;
    };
  }, [key, load]);
  return loaded?.key === key ? loaded.value : null;
}
