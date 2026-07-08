# 悦的photo · 影像自动放映网站

一个纯静态的图片展示网站，亮色主题，首页显示「欢迎」，主舞台直接展示图片并**每 4 秒自动翻页**，支持相册切换、手动控制与响应式布局。无需后端、无需构建，双击 `index.html` 即可使用。

---

## ✨ 功能特性

- **亮色主题**：浅色背景 + 蓝绿渐变强调色，柔和光晕装饰
- **「欢迎」首页**：渐变标题 + 简介
- **自动翻页放映**：主舞台直接显示大图，每 4 秒自动切换，带进度条与淡入淡出过渡
- **三相册直接切换**：桌面截图 / 终末地 / 绝区零，点顶部胶囊标签直接跳转到该相册
- **跨相册连续连播**：自动翻页与上一张/下一张可跨越相册边界，放完一张相册后自动衔接下一相册，循环往复
- **多种手动控制**：
  - 左右箭头按钮、上一张/下一张
  - 缩略图条点击跳转
  - 键盘 ← →（空格暂停/播放）
- **智能暂停**：鼠标悬停舞台自动暂停；页面切到后台暂停以节省资源
- **播放/暂停按钮**：随时控制自动放映
- **响应式**：桌面 / 平板 / 手机 自适应布局
- **加载优化**：缩略图原生 `loading="lazy"`、下一张图片预加载

---

## 📁 目录结构

```
悦的photo/
├── index.html              # 主页（欢迎 + 相册 + 自动放映舞台 + 缩略图条）
├── css/
│   └── style.css          # 亮色主题 + 响应式样式
├── js/
│   ├── data.js            # 图片清单（由 build/build_final.py 自动生成）
│   └── gallery.js         # 自动放映、相册切换、翻页逻辑
├── images/
│   ├── thumbs/<相册>/     # 缩略图（max 400px，JPEG q80）
│   └── full/<相册>/       # 大图（max 1920px，JPEG q85）
└── build/
    ├── build_final.py     # 构建脚本：生成缩略图/大图 + data.js
    └── select.py         # 美学打分预筛脚本（可选，用于挑选候选图）
```

> 相册目录名：`screenshots`（桌面截图）、`endfield`（终末地）、`zzz`（绝区零）

---

## 🚀 使用方式

### 直接浏览
双击 `index.html`，在浏览器中打开即可。网站使用相对路径与全局变量加载图片数据，**无需启动服务器**，`file://` 协议直接可用。

### 操作说明
| 操作 | 效果 |
|------|------|
| 自动播放 | 每 4 秒切到下一张，进度条显示倒计时 |
| 点击 ‹ / › | 上一张 / 下一张（重置计时） |
| 点击缩略图 | 跳转到指定图片 |
| 键盘 ← → | 上一张 / 下一张 |
| 键盘 空格 | 暂停 / 播放 |
| 鼠标悬停舞台 | 自动暂停 |
| 顶部相册标签 | 切换相册，从头放映 |

---

## 🛠️ 重新生成图片（修改图片集）

如需更换、增删图片，编辑 `build/build_final.py` 顶部的 `GALLERY` 列表（每项为 `相册, 源图绝对路径, 标题`），然后运行：

```bash
# 1. 准备环境（仅需一次）
"C:\Users\ASUS\.workbuddy\binaries\python\versions\3.13.12\python.exe" -m venv "C:\Users\ASUS\.workbuddy\binaries\python\envs\default"
"C:\Users\ASUS\.workbuddy\binaries\python\envs\default\Scripts\python.exe" -m pip install Pillow

# 2. 生成缩略图、大图与 data.js
cd <网站根目录>
"C:\Users\ASUS\.workbuddy\binaries\python\envs\default\Scripts\python.exe" build/build_final.py
```

运行后会重新生成 `images/thumbs/`、`images/full/` 与 `js/data.js`。

### 挑选候选图（可选）
`build/select.py` 可对三个源目录的所有图片按「色彩鲜艳度 + 对比度 + 明暗适中」打分，输出候选缩略图拼接板 `build/contact_<相册>.png` 与 `build/candidates.json`，便于人工挑选精美图片。

```bash
"C:\Users\ASUS\.workbuddy\binaries\python\envs\default\Scripts\python.exe" build/select.py
```

---

## 🎨 设计参数

| 项目 | 值 |
|------|------|
| 主题 | 亮色 |
| 背景 | `#eef2f7` |
| 卡片 | `#ffffff` |
| 强调色 | `#5b7cf6`（蓝）/ `#3fb6a8`（青） |
| 文字 | `#1f2937`（主）/ `#6b7280`（次） |
| 缩略图尺寸 | max 400px，JPEG q80 |
| 大图尺寸 | max 1920px，JPEG q85 |
| 自动翻页间隔 | 4000 ms（在 `js/gallery.js` 的 `INTERVAL` 修改） |

---

## 📦 部署

整站为纯静态文件，复制到任意目录后双击 `index.html` 即可。示例（覆盖到目标目录）：

```powershell
Copy-Item -Path "<网站根目录>\*" -Destination "D:\目标\目录\" -Recurse -Force
```

也可上传到任意静态托管（GitHub Pages、对象存储、EdgeOne Pages 等）。

---

## 🖼️ 图片来源

| 相册 | 来源目录 | 说明 |
|------|---------|------|
| 桌面截图 | `C:\Users\ASUS\Pictures\Screenshots` | Windows 桌面截图 |
| 终末地 | `C:\Users\ASUS\Pictures\ENDFIELD` | 《明日方舟：终末地》游戏截图 |
| 绝区零 | `D:\Game\miHoYo Launcher\games\ZenlessZoneZero Game\ScreenShot` | 《绝区零》游戏截图 |

---

## 🧰 技术栈

- **HTML + CSS + 原生 JavaScript**（无框架、无后端、无构建步骤）
- **Pillow**（Python 图片处理，生成缩略图与大图）
- 数据加载：`js/data.js` 全局变量 `window.PHOTO_DATA`（`file://` 下最可靠）

---

_悦的photo · 定格每一帧心动_
