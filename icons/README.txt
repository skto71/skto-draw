СКТО | Жеребьёвка — комплект иконок

Содержимое папки icons/ загрузите в корень репозитория GitHub Pages,
сохранив структуру папок.

Файлы для manifest.json:
- icons/icon-192.png (192×192)
- icons/icon-512.png (512×512)

Пример блока icons для manifest.json:
[
  {
    "src": "icons/icon-192.png",
    "sizes": "192x192",
    "type": "image/png"
  },
  {
    "src": "icons/icon-512.png",
    "sizes": "512x512",
    "type": "image/png"
  }
]

Для iPhone можно подключить:
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">

Маленькие favicon:
- icons/favicon-32.png
- icons/favicon-16.png

Важно: этот архив содержит только графические файлы и инструкцию.
Он не заменяет исходный manifest.json и остальные файлы приложения.
