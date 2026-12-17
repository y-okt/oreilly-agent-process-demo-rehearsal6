# カード #2 の検証：共通の hook と lint

## 期待

- 顧客の注文を読み込んでいる間に「次の顧客」を押しても、見出しが「久保田 弘」、注文の一覧が ORD-0061 から始まる。#1 で直した動きのまま変わらない。
- ページから `fetch` や `src/lib/` の `fetch` で始まる関数を直接呼ぶと、`pnpm lint` がエラーになる。

## 手順

1. 「久保 達也」の応答だけを3秒遅らせ、`reset` → `customer "久保 達也"` → `next` → `idle` を10回。前は #1 の修正が入ったコード、後はこのカードのコード。
2. `src/pages/SettingsPage.tsx` に `fetch` の呼び出しを1行、`src/pages/Probe.tsx` に `fetchCustomerOrders` の import を足して、`pnpm lint` を流す。確かめた後で2つとも戻す。

## 実際

前の顧客の注文が出た回数（期待と違った回数）：

- 前：10回中0回
- 後：10回中0回

後の10回とも、見出しは「久保田 弘」、合計金額は ￥782,080、一覧は ORD-0061 から始まった。この手順は #1 と同じで、#1 の修正が無いコードでは10回中10回起きる（`tasks/1/verification.md`）。

直接の呼び出しは、前は lint を通っていた。後は、足した2か所ともエラーになった。

`eslint.config.js` の変更は、計画どおり人が入れた（この検証の前の、別のコミット）。実装の担当は触っていない。

## 証拠

画面の画像は、PR の説明に載せた（リポジトリには入れていない）。

```text
src/pages/Probe.tsx
  1:10  error  'fetchCustomerOrders' import from '../lib/customers.ts' is restricted from being used by a pattern. ページからは src/lib の fetch で始まる関数を直接呼ばず、hook（useCustomerOrders など）を使ってください。古い応答を捨てるためです。  no-restricted-imports

src/pages/SettingsPage.tsx
  20:1  error  Unexpected use of 'fetch'. ページからは fetch を直接呼ばず、src/lib の hook（useCustomerOrders など）を使ってください。古い応答を捨てるためです。  no-restricted-globals

✖ 2 problems (2 errors, 0 warnings)
```

`pnpm typecheck`・`pnpm lint`・`pnpm check:feature-map`・`pnpm build` は通った。

確かめていないこと：`window.fetch` や `globalThis.fetch` と書いた呼び出し（この lint の規則では止まらない）。`import * as` でまとめて取り込んだ呼び出し。`src/components/` に足した場合。
