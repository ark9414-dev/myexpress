# 設計

## 系統架構

```text
瀏覽器
  -> 前端頁面
  -> Express.js API
  -> SQLite 資料庫
```

## 資料模型
最小可用資料欄位可以先設計成：
- `id`
- `date`
- `item_name`
- `price`
- `created_at`
- `updated_at`

如果之後要更貼近電費主題，可以再擴充：
- `usage_kwh`
- `billing_period`
- `note`

## API 形式
- `GET /api/records`：列出與搜尋資料。
- `POST /api/records`：新增一筆資料。
- `GET /api/records/:id`：取得單筆資料。
- `PUT /api/records/:id`：需要時可編輯資料。
- `DELETE /api/records/:id`：需要時可刪除資料。

## 查詢行為
- 搜尋框可依商品名稱篩選，也可加上日期區間。
- 結果預設依日期由新到舊排列。
- 若使用者只輸入部分文字，後端要支援模糊比對。

## 風險
- 如果畫面只顯示原始價格，網站可能比較像資料表，不像電費分析工具，之後可能需要再加趨勢呈現。
- SQLite 很適合這個規模，但 schema 變更要預先規劃。
- 日期格式要先統一，避免查詢時出現排序與比對問題。
