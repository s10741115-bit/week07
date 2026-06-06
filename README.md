# 旅跡・TravelLog ── 旅遊紀錄網站 (期末專題)

一個為旅行愛好者設計的精美旅遊紀錄網站。本專案為高中資訊課程之期末專題，基於 **Next.js (App Router)** 架構開發，並完全符合無登入系統、無資料庫的極簡部署規範，採用本地 JSON 檔案作為資料庫儲存。

---

## 🎯 專案特色

1. **極致美學視覺介面**：採用和諧的漸層背景與現代 Tailwind CSS 排版，支援 Glassmorphism 圓角卡片設計、滑鼠懸停縮放等微動畫，操作流暢精緻。
2. **多維度旅遊數據看板**：實時統計並呈現「總旅程數」、「累積消費」、「平均每趟花費」以及「最常出現標籤」，讓旅遊成果一目了然。
3. **即時檢索與進階排序**：支援輸入旅程標題、目的地城市或內容日記的關鍵字全文檢索，並能依建立時間、滿意度評分與總花費金額進行排序。
4. **熱門標籤快速篩選**：點擊特定標籤（例如 `#美食`、`#放鬆`）即可一鍵篩選符合條件的所有旅遊卡片。
5. **整合式 CRUD 彈窗**：
   - **新增/編輯紀錄**：支援星級評分（1~5 星）互動點選、總花費防呆、開始/結束日期合理性驗證。
   - **精美預設圖**：內建多款精選 Unsplash 風景相片網址（例如：日本櫻花、海島沙灘、城市夜景），供使用者一鍵套用。
   - **詳細內容視窗**：點擊卡片可開啟精美的全文閱讀 Modal，顯示完整的遊記、統計指標及建立時間。
   - **防誤刪提示**：刪除前會彈出二次確認視窗，保護資料安全。

---

## ⚙️ 專案限制與架構設計

本專案完全遵循以下技術邊界與開發限制：
* **前端首頁**：`app/page.tsx`
* **後端 API 路由**：`app/api/items/route.ts` （使用 `GET` 與 `POST`）
* **資料儲存**：`data/data.json` （使用本地 JSON 格式保存，未串接資料庫，具備自動建檔與目錄初始化機制）
* **前端互動**：使用 `fetch()` 與後端 API 同步，並搭配 React `useState` / `useEffect` 狀態管理。
* **開發語言與樣式**：**TypeScript** 與 **Tailwind CSS (v4)**。
* **無登入與驗證系統** / **無外部 OpenAI API**。

---

## 📁 檔案結構

```
week07/
├── final-project/               # Next.js 專案主程式
│   ├── app/
│   │   ├── api/items/route.ts   # 後端 API：處理 GET (讀取檔案) 與 POST (寫入檔案)
│   │   ├── page.tsx             # 前端首頁 (包含 Dashboard、清單、互動 Modals)
│   │   ├── globals.css          # 全域 CSS
│   │   └── layout.tsx           # 頁面版型
│   ├── data/
│   │   └── data.json            # 本地 JSON 資料庫 (包含建置的旅遊測試資料)
│   ├── public/                  # 靜態資源
│   ├── package.json             # 依賴宣告
│   ├── tsconfig.json            # TS 設定
│   └── tailwind.config.ts
├── .gitignore                   # Git 忽略檔案設定 (防止 node_modules 與 .next 進入版本控管)
└── README.md                    # 本專案說明文件 (此檔案)
```

---

## 🛠️ 本地安裝與運行步驟

1. **複製專案到本地**：
   ```bash
   git clone https://github.com/s10741115-bit/week07.git
   cd week07/final-project
   ```

2. **安裝套件**：
   ```bash
   npm install
   ```

3. **啟動開發伺服器**：
   ```bash
   npm run dev
   ```

4. **瀏覽網頁**：
   開啟瀏覽器造訪 [http://localhost:3000](http://localhost:3000)。

---

## 📊 資料格式範例 (`data/data.json`)
```json
{
  "items": [
    {
      "id": "trip_1717651200000",
      "title": "日本東京五天四夜櫻花季之旅",
      "destination": "日本東京",
      "startDate": "2026-04-01",
      "endDate": "2026-04-05",
      "rating": 5,
      "cost": 35000,
      "content": "這次去東京賞櫻運氣非常好，剛好遇到滿開！我們去了新宿御苑和上野恩賜公園，櫻花雨真的很壯觀。此外還吃了超好吃的拉麵跟燒肉，花費雖然有點多，但非常值得！",
      "imageUrl": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800",
      "tags": ["賞櫻", "美食", "日本"],
      "createdAt": "2026-04-06T12:00:00.000Z"
    }
  ]
}
```
