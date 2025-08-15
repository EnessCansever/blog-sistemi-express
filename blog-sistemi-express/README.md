# Basit Blog Sistemi — Express.js Sürümü

Bu proje, **Basit Blog Sistemi** gereksinimlerini **Express.js** ile uygular.
Dosya işlemleri `fs`, yol işlemleri `path`, olay sistemi için `events` kullanılmıştır.

## Proje Yapısı

```text
blog-sistemi-express/
├── index.js
├── blogManager.js
├── blogs/
│   ├── blog-1.json
│   ├── blog-2.json
│   └── blog-3.json
├── logs/
│   └── activity.log
├── public/
│   └── 404.html
├── package.json
└── README.md
```

## Kurulum

```bash
npm install
npm start
# http://localhost:3000
```

## API

- `GET /` — Hoş geldiniz mesajı
- `GET /blogs` — Tüm blogları listeler
- `GET /blog/:id` — Blog detayını döndürür ve okuma sayısını 1 arttırır
- `POST /create` — Yeni blog oluşturur
  - Body (JSON): `{ "title": "Başlık", "content": "İçerik..." }`
- `GET /search?q=kelime` — (Bonus) Başlık/içerikte arama
- `GET /top` — (Bonus) En çok okunan 5 blog

> Geçersiz isteklerde `public/404.html` döner.

## Örnek İstekler

```bash
# Blog listesi
curl http://localhost:3000/blogs

# Belirli blogu oku
curl http://localhost:3000/blog/1

# Blog oluştur
curl -X POST http://localhost:3000/create       -H "Content-Type: application/json"       -d '{"title":"Yeni Blog","content":"İçerik..."}'

# Arama
curl "http://localhost:3000/search?q=blog"
```

## Notlar
- Blog dosyaları `blogs/` klasöründe `blog-<id>.json` şeklinde tutulur.
- `logs/activity.log` içine event tetiklemeleri yazılır (`blogCreated`, `blogRead`, `blogDeleted`).
- Kod, işletim sisteminden bağımsız çalışacak şekilde `path.join` kullanır.
