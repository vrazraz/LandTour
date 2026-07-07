#!/usr/bin/env python3
"""Собирает всю игру в один самодостаточный файл pushjump.html.

Инлайнит CSS, все JS-модули и спрайт персонажа (base64), чтобы игра
открывалась двойным кликом через file:// без сервера и сборки.

Запуск из корня репозитория:  python3 scripts/build_single.py
"""
import base64
import re

with open('assets/character.png', 'rb') as f:
    b64 = base64.b64encode(f.read()).decode()
data_uri = f"data:image/png;base64,{b64}"

css = open('style.css', 'r', encoding='utf-8').read()

js_files = ['src/config.js', 'src/utils.js', 'src/input.js', 'src/bullet.js',
            'src/enemy.js', 'src/platforms.js', 'src/player.js', 'src/game.js', 'src/main.js']
js = "\n".join(open(f, 'r', encoding='utf-8').read() for f in js_files)
js = js.replace("sprite.src = 'assets/character.png';", "sprite.src = CHARACTER_DATA_URI;")

html = open('index.html', 'r', encoding='utf-8').read()
body = re.search(r'<body>(.*?)</body>', html, re.S).group(1)
body = re.sub(r'\s*<script src="[^"]+"></script>', '', body)
body = body.replace('src="assets/character.png"', 'src="' + data_uri + '"')

out = f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
<meta name="theme-color" content="#0a0a1f" />
<title>push jump</title>
<link rel="icon" href="{data_uri}" />
<style>
{css}
</style>
</head>
<body>
{body}
<script>
const CHARACTER_DATA_URI = "{data_uri}";
{js}
</script>
</body>
</html>
"""
open('pushjump.html', 'w', encoding='utf-8').write(out)
print("pushjump.html:", len(out), "bytes")
