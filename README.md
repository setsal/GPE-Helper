<p align="center">
  <a href="https://gpe-helper.setsal.dev/" target="_blank" rel="noopener noreferrer">
    <img src="https://i.imgur.com/2K698Mr.png" alt="GPE Helper" />
  </a>
</p>

## About

**GPE Helper** — GPE 歷史出題狀況資料與頻率分析工具。

因為當初想要有策略地練習 GPE，所以寫了這個小專案，統計學校歷次程式檢定的考題類型、通過率與出題頻率，並提供離線題目快照方便校外練習。

> **資料範圍與協作說明**：由於作者已畢業多年（從 NCTU 到 NYCU），目前已無法存取校內系統與更新題庫，目前收錄的考試與題庫資料範圍為 **2018-01 ～ 2021-05**。非常歡迎在校同學或手邊有近幾年資料的朋友透過 GitHub PR 協助補充（詳見 [CONTRIBUTING.md](./CONTRIBUTING.md)）。

## Features

- **題目一覽**：支援關鍵字搜尋（題號、名稱、分類標籤）、多欄位排序（AC 率、OnSite 次數、Access 次數、出現次數、最後出現時間、推薦度）
- **考試一覽**：依 2018–2021 各場次考試檢視歷次出題與通過率
- **離線題目快照**：結構化呈現題目敘述、時間限制與 Sample Input / Output（支援一鍵複製測資）
- **我的最愛**：純前端透過瀏覽器 `localStorage`（`gpe-favorite`）儲存，相容舊版紀錄
- **雙語與介面支援**：支援繁體中文 / 英文（i18n）、深淺色模式（Dark / Light Mode）與手機版響應式導覽

## Demo

![GPE Helper 新版介面操作示範](./frontend/public/demo-v2.webp)

> 透過 `cd web && npm run demo:record` 以 Playwright 自動化錄製並輸出為 WebP。

## Project Structure

- `web/` — **新版前端主專案**（Vite + React + TypeScript + Tailwind CSS + Cloudflare Workers Static Assets）
- `pybin/` — Python 資料爬蟲與快照解析腳本（包含 `parseSnapshots.py`）
- `frontend/` — **舊版前端（Deprecated，目前暫時保留）**，其中 `frontend/public/` 目前仍作為靜態資料（`exams.json`、`problems.json`、`question_snapshots/`）的共用來源
- `design-system/` — UI/UX 設計系統規範（`MASTER.md`）

## Development (`web/`)

```bash
cd web
npm install
npm run dev
```

### Build & Lint

```bash
cd web
npm run lint
npm run build
```

若需要重新解析題目快照（將 `contents/*.json` 轉為結構化 `parsed/*.json`）：

```bash
python pybin/parseSnapshots.py
```

### Deployment (Cloudflare Workers)

新版前端透過 `web/wrangler.jsonc` 部署至 Cloudflare Workers Static Assets（`not_found_handling: "single-page-application"`）。若需啟用 Google Analytics 4，請在建置環境變數設定 `VITE_GA_MEASUREMENT_ID`。

## Contributing

歡迎參考 [CONTRIBUTING.md](./CONTRIBUTING.md) 提交 PR 協助補充最新考試場次與題目快照。

## Other

- 當年專案開發心得：[https://blog.setsal.dev/gpe-helper/](https://blog.setsal.dev/gpe-helper/)
- 如果覺得這個專案對你有幫助，歡迎給個 ⭐ 支持！
