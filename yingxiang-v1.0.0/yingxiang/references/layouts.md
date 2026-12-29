# 生成输入与检查

## 运行

本技能路径记为 SKILL。通过 load_workspace_dependencies 得到 Codex 自带 Node 可执行文件，记为 NODE。脚本从该 Node 的同级运行环境解析 sharp、@oai/artifact-tool。工作目录使用本次任务自己的临时目录。只运行所需命令，输出文件名须尚未存在。

```sh
"$NODE" "$SKILL/scripts/render.mjs" deck.json preview.html
"$NODE" "$SKILL/scripts/render.mjs" deck.json draft.pptx
```

HTML 内嵌完整的 CN 字体、许可及图片，正文可搜索，离线使用。点击缩略图打开单页，左右键、Home、End、滑动切换，Esc 回总览，浏览器打印全部页面。PPTX 为本地生成助手的可编辑稿。按演示文稿工作流检查和交付，勿交付工具产生的 inspect.ndjson。若使用原生编辑器，布局位置见 assets/template.html 和 scripts/powerpoint.mjs。

模板内含的样片为 AI 生成，样例数字与文字仅作演示。需要重现《光的路径》示例时将输入路径改成 "$SKILL/assets/demo/deck.json"。查看 [完整数据示例](../assets/demo/deck.json) 可了解 14 种版式，勿将该文件直接用作真实项目的数据源。图片和字体都在本技能中，没有原项目路径依赖。

## 数据格式

UTF-8 JSON 根对象只需 title 与非空 slides 数组。各页 layout 是固定版式编号，和输出页序无关。所有内容用纯文本；手动换行用 JSON 转义符 \n。每个项目从空数组开始，不需要把用户的每段话都塞进这个示例的固定篇幅。

```json
{
  "title": "工作室开放日",
  "slides": [
    {"layout":11,"quote":"工作室开放日","source":"春季活动提案"},
    {"layout":7,"title":"当天安排","items":[["上午","布展与试灯。"],["下午","开放参观。"]]},
    {"layout":13,"title":"分工","items":[["展陈","确认作品位置。"],["接待","准备导览资料。"]]}
  ]
}
```

每项 images 使用本地文件路径数组，路径相对 JSON 文件，亦可使用绝对路径。可写为 ["图.jpg"] 或 [{"src":"图.png","alt":"画面说明","fit":"contain"}]。默认 cover 采用居中裁切，contain 完整保留图像。需要局部时给单张图增加 crop 数组，依次是相对于原图的左、上、宽、高，均在 0–1 之间。例如 [0.25,0,0.5,1] 取中央一半。原图不会改动。适合 JPEG、PNG 和 WebP。未传图片或字段时不自动插入示例。每张图在 PPT 里都是可替换图片，裁切范围外的部分需要从原图重新取用。

| layout | 必填字段 | 选填字段 | 安排建议 |
|---|---|---|---|
| 1 | title, images × 1 | sub, issue | 图框 680 × 448，短标题 |
| 2 | title, columns | sub | columns 是两个字符串。各栏约 25 字一行，每栏宜 4–7 行 |
| 3 | title, body, images × 1 | | 500 方图，正文约 40–65 字 |
| 4 | images × 1 | caption | 960 × 540，图注一行 |
| 5 | title, body, images × 1 | note | 680 × 454，正文约 50–70 字，短注不超过两行 |
| 6 | title, headers, rows | sub, total, note | headers 是 2–6 项列名数组，rows 是等长行组成的二维数组，total 是一行合计。含合计最多五行，数字或字符串。单位放表头 |
| 7 | title, items | | 1–3 个 [时间, 动作]，时间 6 个字以内，动作一句 |
| 8 | title, images × 1 | light | 1280 × 720，标题居中偏上。深色画面可传 true 用白字 |
| 9 | images × 2 | caption | 两张 500 方图，共用一行图注 |
| 10 | title, images × 3 | | 三张 320 × 360，优先保留原构图 |
| 11 | quote | source | 正文一至两行，非引文不加引号 |
| 12 | title, images × 1 | body | 780 × 520，标题约 10 字，正文两三行 |
| 13 | title, items | | 1–3 个 [标签, 说明]，标签约 6 字、说明约 20 字 |
| 14 | title, images × 1 | body | 320 方图，收束语一至两行 |

## 验收

渲染后检查页面数与顺序、四角是否清空、投影字号、引文出处、图片焦点、数据单位和脚注。HTML 检查窄屏、键盘切换及打印，PPT 检查标题继承、原生表格和多行文本框。不同平台中文字宽会略有差别，字数建议不能代替看图。PPTX 引用字体名称，未嵌入字体文件。两款 OTF 在 assets/fonts 下，同目录保留 Adobe 的许可。生成器不做外部上传、字体安装或授权变更。
