---
name: 每日推歌
category: music-operations
description: |
  网易云音乐「每日推歌挑战」系列内容生产助手。包含两大能力：
  1. 推歌内容生产：基于创作小喇叭账号多期内容学习蒸馏，提供完整的一周推歌日历文案、图片内容规划、周启动贴/翻牌贴写作，覆盖图文内容从选题→主题设计→文案创作的全链路。
  2. 翻牌素材抓取：从翻牌候选表格中批量抓取动态笔记的高清首图、完整用户名（含表情）、歌曲名、歌手名、专辑封面，整理到本地文件夹。

  触发场景：
  - 用户说"每日推歌""推歌挑战""每日推歌挑战"
  - 用户需要生成本周推歌日历图文内容
  - 用户需要写推歌周启动帖/翻牌帖文案
  - 用户需要设计7天推歌主题关键词
  - 用户提供翻牌候选表格 + 说"抓取信息"
  - 用户提供动态链接/动态id + 说"抓取信息"
version: 1.1.0
author: tangcongyang
tags:
  - music
  - daily-song
  - copywriting
  - netease-music
  - content-creation
  - UGC
  - scraper
  - 翻牌
triggers:
  - 每日推歌
  - 推歌挑战
  - 每日推歌挑战
  - 推歌日历
  - 周启动帖
  - 翻牌帖
  - 一周推歌
  - 抓取信息
  - 抓取翻牌素材
---

# 每日推歌挑战 Skill

包含两大能力模块：**推歌内容生产** + **翻牌素材抓取**。

---

## 能力一：推歌内容生产

基于网易云音乐创作小喇叭账号「#每日推歌挑战#」系列历史内容学习蒸馏，覆盖：**推歌主题设计 → 周启动帖文案 → 推歌日历图内容 → 周翻牌帖文案** 的完整内容生产链路。

### 什么时候使用

- 用户说"每日推歌""推歌挑战""帮我写推歌帖子"
- 需要生成本周 #每日推歌挑战# 的周启动帖（含图片文字内容+正文文案）
- 需要生成周翻牌帖（回顾优质用户内容+再次邀约）
- 需要设计7天主题关键词日历

### 核心原则

1. 每周内容围绕**时间节点感知**展开：结合节气、节假日、明星生日等做"彩蛋"设计
2. **情绪分层覆盖**：7天主题需覆盖唤醒/轻盈/治愈/深沉/释放/探索/慵懒等不同情绪带
3. **文案亲切口语化**：用"你""我们"拉近距离，将音乐与具体生活场景绑定
4. **固定结构不变**：每周两帖型（启动贴+翻牌贴），话题标签 #每日推歌挑战# 结尾必须保留

### 执行流程

> ⚠️ **警示：AI 容易将日期与星期对应错误（见 `knowledge_base.md` 第六节）。Step 0 为强制前置步骤，不可跳过。**

**Step 0【强制】日期校验**
读取系统当前时间，精确确认今日日期与星期，推算本周周一～周日的完整日期列表，并在开始生成内容前向用户展示校验结果：
```
【日历校验】
本周范围：XXXX年X月X日（周一）～ X月X日（周日）
今日：X月X日（周X）
特殊节点：[节假日/生日/节气]
✅ 校验完成，开始生成内容
```

1. 收集当周时间信息（节假日/节气/知名音乐人生日/热点事件）
2. 参考 `knowledge_base.md` 中的主题关键词库，设计7天情绪主题
3. 按 `templates.md` 中的文案模板，填写周启动帖正文
4. 按 `templates.md` 中的图片内容规范，输出推歌日历图的文字内容（供视觉设计使用）
5. 如有用户笔记@翻牌需求，按翻牌帖模板生成回顾文案

### 附属文件

- `templates.md`：周启动帖、翻牌帖、图片内容的完整文案模板
- `knowledge_base.md`：7天主题设计方法论、关键词库、彩蛋设计规则、语言风格指南

---

## 能力二：翻牌素材抓取

从网易云音乐翻牌候选表格批量抓取笔记素材，输出整理好的文件夹。

### 什么时候使用

- 用户提供翻牌候选表格（包含动态链接、动态id、相关资源id等列）+ 说"抓取信息"
- 用户要求抓取网易云音乐动态/笔记的首图、用户名、歌曲信息
- 用户要求整理翻牌素材到本地文件夹

### Quick Reference

```bash
node ~/.agents/skills/每日推歌/scripts/src/scrape.mjs \
  --events '[{"id":"动态id","uid":"用户uid","resourceId":"资源id"}]' \
  --output '/path/to/output/folder' \
  --date '6月26日'
```

### Input Format

从表格中提取以下字段（每行一条候选笔记）：

| 必需字段 | 来源 |
|---------|------|
| 动态id | 表格"动态id"列 |
| 用户UID | 从动态链接中提取 `uid=xxx` 参数 |
| 相关资源id | 表格"相关资源id"列（即歌曲id） |

动态链接格式：`https://music.163.com/#/event?id={动态id}&uid={uid}`

### Workflow

#### Step 1 — 解析表格数据

从用户提供的翻牌表格中提取每条笔记的：
- 动态id
- uid（从动态链接 URL 参数中解析）
- 相关资源id（歌曲id）

#### Step 2 — 获取用户完整昵称

**API**: `https://music.163.com/api/v1/user/detail/{uid}`

```bash
curl -s "https://music.163.com/api/v1/user/detail/{uid}" \
  -H "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" \
  -H "Referer: https://music.163.com/"
```

响应路径：`response.profile.nickname`

**重要**: 用户名必须完整捕获，包括所有 emoji 表情符号。

#### Step 3 — 获取歌曲信息

**API**: `https://music.163.com/api/song/detail/?id={resourceId}&ids=[{resourceId}]`

```bash
curl -s "https://music.163.com/api/song/detail/?id={resourceId}&ids=%5B{resourceId}%5D" \
  -H "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" \
  -H "Referer: https://music.163.com/"
```

提取字段：
- `songs[0].name` → 歌曲名
- `songs[0].artists[*].name` → 歌手名（多个歌手用 `/` 分隔）
- `songs[0].album.picUrl` → 专辑封面高清URL

#### Step 4 — 抓取笔记首图

使用 Playwright 渲染网易云音乐移动端 H5 页面获取笔记配图。

**URL**: `https://y.music.163.com/m/event?id={动态id}&uid={uid}`

```javascript
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const context = await browser.newContext({
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
  viewport: { width: 375, height: 812 },
  isMobile: true,
});
```

**图片提取规则**:
- 页面上 `img` 元素，src 包含 `126.net`
- 排除 UI 元素图（logo、emoji、default）
- 带 `?imageView=1&thumbnail=750x0` 参数的是笔记配图
- **去掉 URL 中的 `?imageView=1&thumbnail=750x0` 参数即为高清原图**
- 第一张配图为首图，第二张为第二图

**防限流**: 多条动态之间间隔 8 秒，每条动态单独创建 context 后关闭。

#### Step 5 — 整理输出文件夹

**文件夹结构：**

```
{日期}翻牌素材/
├── 汇总.md
├── 1_{完整用户名含emoji}/
│   ├── 首图.jpg
│   ├── 第二图.jpg          (如有)
│   └── {歌曲名}-{歌手1/歌手2}.jpg   (专辑封面)
├── 2_{完整用户名含emoji}/
│   └── ...
└── ...
```

**文件命名规则：**

| 文件 | 命名格式 |
|------|---------|
| 子文件夹 | `{序号}_{完整用户名}` (包含全部emoji) |
| 笔记首图 | `首图.jpg` |
| 笔记其他图 | `第二图.jpg`, `第三图.jpg` ... |
| 专辑封面 | `{歌曲名}-{歌手名}.jpg` |

**歌手名规则**: 多位歌手之间用 `/` 分隔。macOS 文件名不能含 `/`，终端中使用 `:` 代替（Finder 中显示为 `/`）。

#### Step 6 — 下载图片

```bash
# 首图（去掉缩略参数）
curl -so "{folder}/首图.jpg" "{首图URL（无参数）}"

# 专辑封面
curl -so "{folder}/{歌曲名}-{歌手名}.jpg" "{album.picUrl}"
```

### Dependencies

| 依赖 | 用途 |
|------|------|
| Node.js >= 18 | 运行 Playwright 脚本 |
| Playwright (from popo-doc-read) | 渲染移动端页面抓取首图 |
| Google Chrome | Playwright 浏览器引擎 |
| curl | 调用 API 和下载图片 |

Playwright 复用 popo-doc-read 的安装：`~/.agents/skills/popo-doc-read/scripts/node_modules/playwright/index.mjs`

### Troubleshooting

| 问题 | 原因 | 解决 |
|------|------|------|
| 移动端页面"访问人数过多" | 请求过快被限流 | 增大间隔到 10-15 秒 |
| 用户名 emoji 丢失 | 终端编码问题 | 用 python3/node 解析 JSON，不用 shell 截取 |
| 歌曲 API 返回空 | resourceId 非歌曲 | 尝试 playlist/album/mv 接口 |
| 首图下载 0 字节 | CDN 限制 | 添加 `-H "Referer: https://music.163.com/"` |

---

## 注意

- 推歌内容的完整细则和模板见 `templates.md` 和 `knowledge_base.md`
- 抓取功能的环境配置见 `references/env-setup.md`
- 翻牌素材抓取不需要网易云音乐登录
- 表格来源可能是 POPO 文档，配合 `popo-doc-read` skill 先读取表格内容
