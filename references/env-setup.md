# Environment Setup — 翻牌素材抓取

## Dependencies

复用 `popo-doc-read` 的 Playwright，无需额外 npm install。

| 依赖 | 版本 | 检查方式 |
|------|------|---------|
| Node.js | >= 18 | `node --version` |
| Google Chrome | 最新版 | `ls "/Applications/Google Chrome.app"` |
| Playwright | (from popo-doc-read) | `ls ~/.agents/skills/popo-doc-read/scripts/node_modules/playwright/` |
| curl | 系统自带 | `which curl` |

不需要网易云音乐登录。

## Rate Limiting

- 用户详情 API / 歌曲详情 API: 无限制
- 移动端 H5 页面 (`y.music.163.com`): 有频率限制，间隔 8-10 秒

## Troubleshooting

| 问题 | 解决 |
|------|------|
| H5 页面"访问人数过多" | 增大间隔到 15 秒，或分批处理 |
| 用户名 emoji 丢失 | 用 JSON 解析获取，不用 shell 截取 |
| macOS 文件名含 `/` | 终端用 `:` 代替，Finder 显示为 `/` |
| resourceId 非歌曲 | 尝试 playlist/album/mv 接口 |
