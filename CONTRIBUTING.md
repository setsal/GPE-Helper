# Contributing to GPE Helper

感謝你願意一起維護 **GPE Helper**！  
由於原作者已畢業多年（從 NCTU 到 NYCU），目前已無法存取校內網路與 `gpe3.acm-icpc.tw` 系統，因此網站內的題庫與考試資料目前停留在 **2018-01 ～ 2021-05**。

如果你是 NYCU 在校生、或手邊有歷屆 GPE 考題與統計資料，非常歡迎透過 Pull Request 協助更新，讓這個小工具能繼續幫助更多準備 GPE 的同學！

---

## 你可以貢獻什麼？

1. **補充最新考試場次與題目資料**
   - `frontend/public/exams.json`：各次考試的日期、名稱與題目清單
   - `frontend/public/problems.json`：題目統計（AC 數、提交數、OnSite、出現次數、分類等）
2. **補齊題目快照（Problem Snapshots）**
   - `frontend/public/question_snapshots/contents/<pid>.json`：原始題目 HTML 快照
   - `frontend/public/question_snapshots/assets/`：題目內附圖片
   - 新增或更新快照後，請執行解析腳本產生結構化 JSON：
     ```bash
     python pybin/parseSnapshots.py
     ```
     這會自動將結構化結果輸出到 `frontend/public/question_snapshots/parsed/<pid>.json`。
3. **前端介面與功能改進**
   - 新版前端位於 `web/`（Vite + React + TypeScript + Tailwind CSS）。

---

## 本地開發與驗證

### 1. 啟動新版前端（`web/`）

```bash
cd web
npm install
npm run dev
```

### 2. 檢查程式碼品質與打包

送出 PR 前，請確認以下指令皆通過：

```bash
cd web
npm run lint
npm run build
```

---

## Pull Request 流程

1. **Fork** 本專案並建立新的分支（例如 `feat/update-2025-exams`）。
2. 更新資料或程式碼，若有新增快照請記得執行 `python pybin/parseSnapshots.py`。
3. **安全檢查**：請勿在 commit 中包含個人帳號密碼、Session Cookie 或任何敏感資訊。
4. 發起 **Pull Request**，簡述本次更新的考試日期範圍或修改內容，原作者會在檢視後協助 Merge。
