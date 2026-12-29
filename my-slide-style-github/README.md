![蓝白微粒 · 版式预览](examples/cover.svg)

# 蓝白微粒 · my-slide-style

一套可用于 PPT、翻页 HTML 和响应式网站的中文排版规则。白底、纯蓝小标、思源黑体 CN、弱渐变粒子。换项目时保留版式比例，按内容重新选页。

[29 种版式](skills/my-slide-style/references/layouts.md) · [视觉规范](skills/my-slide-style/references/design.md) · [网页规则](skills/my-slide-style/references/web.md) · [发布记录](CHANGELOG.md)

## 安装

下载 Release 中的 `my-slide-style-v1.0.0.zip` 并解压，或从源码中取出 `skills/my-slide-style/`。把整个 `my-slide-style` 文件夹放进支持 SKILL.md 的工具所用的技能目录。以 Codex 项目为例，文件应位于 `.agents/skills/my-slide-style/SKILL.md`。已有同名版本时先备份。重新打开项目后，输入以下任一请求。

> 用 $my-slide-style 把这份调研整理成 8 页可编辑 PPT。先讲结论，再用对比图和时间轴呈现证据。

> 用 $my-slide-style 制作可离线打开的作品集网站。按作品切换图片和说明，手机端先图后文。

## 本地试用

从仓库根目录运行。只需 Python 3.9 或更高版本，无第三方 Python 依赖。示例使用随包附带的两张原创矢量图。

```bash
python3 skills/my-slide-style/scripts/web.py examples/project.json demo.html
python3 skills/my-slide-style/scripts/layout.py 05 20 --unit pt
python3 skills/my-slide-style/scripts/wave.py 03 autumn > arch.svg
```

打开 demo.html 体验图文切换。替换 project.json 中的内容和本地图片即可试做自己的页面。输出路径请避开已有文件。粒子工具使用相同种子可复现同一张图。

| 载体 | 规则 |
| --- | --- |
| PPT、翻页 HTML | 1920 × 1080 基准，标题 28 pt，次标题 16 pt，正文 12–13 pt。按素材选择 29 种版式中的一部分 |
| 网站 | 自适应导航、首屏、图文切换、可选视频。760 px 及以下改为单栏 |
| 数据图 | 图例下置，饼图、环图左置，右侧给结论。无装饰粒子 |

字体需本机安装思源黑体 CN Normal 和 Bold。包内不含字体。布局工具输出坐标，PPTX 由具备演示文稿生成能力的工具按规则制作。网页脚本可直接生成单文件项目页。

## 检查与打包

运行 `python3 tools/check.py` 检查示例、布局及粒子。运行 `python3 tools/package.py` 在 dist 生成独立技能包。GitHub Actions 仅执行检查，不会部署网站或创建 Release。

本仓库未附开源许可证。发布者可按权利归属另行确定授权范围。
