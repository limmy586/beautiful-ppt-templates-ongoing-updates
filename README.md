# 影像专刊

一套给中文提案、作品集和项目汇报用的 Codex Skill。用同一份内容，生成可编辑的 PowerPoint 或可离线阅读的单文件 HTML。

版式只用黑白灰，作品保留原色。思源宋体 CN 排标题和正文，思源黑体 CN 排说明和数据。六栏网格，宽页边，全篇无页码、无四角角标。

![《光的路径》十四种版式总览，按从左到右、从上到下排列](yingxiang/references/layouts.png)

## 先看《光的路径》

下载并解压完整项目，打开 [index.html](index.html)。点击任意一页放大，用左右方向键翻页，Esc 回总览。浏览器打印可将整套保存为 PDF。预览从同目录下的 yingxiang 文件夹读取字体，请保留目录结构。

也可以下载 [可编辑的 PowerPoint 样稿](examples/光的路径.pptx)。电脑未安装思源字体时，先安装 [思源宋体 CN](yingxiang/assets/fonts/SourceHanSerifCN-Regular.otf) 和 [思源黑体 CN](yingxiang/assets/fonts/SourceHanSansCN-Regular.otf)，再打开样稿。PPTX 没有内嵌字体。

## 安装到 Codex

1. 解压后找到直接包含 `SKILL.md` 的 **yingxiang** 文件夹。完整项目和独立 Skill 压缩包里都有这一份文件夹，任选其一。
2. 把整个文件夹复制到 Codex 的 skills 目录。macOS 或 Linux 的默认目标为 `~/.codex/skills/yingxiang/SKILL.md`，Windows 为 `%USERPROFILE%\.codex\skills\yingxiang\SKILL.md`。自定义了 CODEX_HOME 时用该目录下的 skills。已有同名版本时先备份。
3. 重新打开 Codex，新建对话，输入 `$yingxiang` 并附上素材。

## 可以直接复制的提示词

**作品集**

> 用 $yingxiang 把附件里的 8 张作品排成一份离线 HTML。第一张做封面，挑两张适合对读的放在一起。作品名用文件名，不补写拍摄故事。

**创意提案**

> 用 $yingxiang 做一份可编辑 PPT。先用双栏交代背景和创意，再用单幅作品展示主视觉，最后列出交付清单。保留海报完整边缘。

**项目汇报**

> 用 $yingxiang 把这份周报做成 PPTX 和 HTML。只用文字、表格和日程，核对表格合计。缺的数据标为待确认。

## 按内容选版式

| 用途 | 版式编号和名称 |
| --- | --- |
| 开场与转场 | 01 封面 · 08 满版章节 · 11 引文 · 14 末页 |
| 文字与分析 | 02 双栏文章 · 03 单栏图文 · 05 图文分析 |
| 作品展示 | 04 单幅作品 · 09 双图对照 · 10 三图组照 · 12 实物或样书 |
| 项目进度 | 06 数据表 · 07 日程 · 13 交付或分工 |

编号用来选版式，不会印在页面上。可以重复、跳过或调整顺序。没有图片时，试试 11 → 02 → 06 → 07 → 13。

## 自定义与运行环境

[输入格式与版式参数](yingxiang/references/layouts.md) · [完整示例数据](yingxiang/assets/demo/deck.json) · [Skill 说明](yingxiang/SKILL.md)

浏览样稿无需安装 Node。重新生成文件使用 Codex 的 Node 运行环境，需要 sharp，生成 PPTX 还需要 @oai/artifact-tool 和 skia-canvas。这些依赖不在压缩包中。生成的单文件 HTML 已内嵌图片和字体，可以单独发送。

## 署名与许可

影像专刊 · v1.0.0

代码和模板采用 [MIT 许可](LICENSE)。两款 Adobe 思源字体按各自的 SIL Open Font License 1.1 分发，详见 [黑体许可](yingxiang/assets/fonts/OFL-Sans.txt) 和 [宋体许可](yingxiang/assets/fonts/OFL-Serif.txt)。示例影像由 AI 生成，文字与数据仅供排版演示。
