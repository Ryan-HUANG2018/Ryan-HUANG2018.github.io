# CLAUDE.md

本仓库是基于 al-folio 的 Jekyll 个人主页。

## 设计规格（必须遵守）

- 改版设计规格在 [docs/redesign/REDESIGN.md](docs/redesign/REDESIGN.md)，参考稿为 `docs/redesign/Main.dc.html`（首页）和 `docs/redesign/Project.dc.html`（仿真项目页）。
- **以后每次改动都必须遵守 REDESIGN.md**：动手前先读一遍，颜色、字体、布局、组件和 front matter 约定以它为准；如果需求和规格冲突，先提出来再改。
- `docs/redesign/` 已在 `_config.yml` 的 `exclude` 中，不会被发布，不要把它移出 exclude。

## 姓名约定（优先于设计稿里的 "Ryan Huang" / "R.HUANG"）

- 网站显示的姓名：**Qiuxiang (Ryan) Huang**。其中 "(Ryan)" 用较细的灰色字体（字重 400、辅助灰色）。首屏大标题和页脚都用这个名字。
- 导航栏 logo：**Q.HUANG**，后面跟 `// fluid dynamics`。
- 页面 `<title>`、SEO / Open Graph / schema 元数据：用 "Qiuxiang (Ryan) Huang"。
- 论文作者署名格式：**Q. Huang**（名字首字母 + 姓）。

## 个人资料来源

- 本机路径写在 `CLAUDE.local.md`（不提交，仓库是公开的）。
- 用户的个人资料（ai-profile）：需要真实内容（简介、新闻、账号、论文等）时从这里找。**只读**：不要修改、移动或删除那个文件夹里的任何文件。从中整理的内容先列给用户确认，再写进本仓库。
- slides-library（用户的 PPT 索引仓库）同样**只读**，也是网站素材来源。网站需要的素材由 Claude 自己去 ai-profile 和 slides-library 里找，不要等用户逐条口述；找到的内容仍按上一条先列给用户确认。
- 仿真视频原片文件夹同样**只读**。用法：复制到 `assets/video/<项目名>/`，再用 `jrottenberg/ffmpeg:6.1-ubuntu` 镜像（不要往网站容器里装 ffmpeg）生成 VP9 `.webm`、视频 40% 处的 poster，以及按卡片比例（约 1.9:1）裁好的 8 秒 `preview.webm`/`preview.jpg`。原 `.mp4` 保留作 H.264 后备。

## 已确认的规格调整（优先于 REDESIGN.md）

- 01 Simulations 的筛选分类是 **Cardiovascular / Bio-locomotion / Heat transfer / Multiphase / Aerospace / FSI methods**（不是规格里的 Turbulence / Multiphase / Heat transfer；Multiphase 和 Aerospace 是用户 2026-11-28 加的；**Rivers & coasts** 随达尔文港页面加入，用户 2026-12-23 看过预览后同意上线）。项目可用 `also: [..]` 同时出现在别的分类下，列表在 `_pages/about.md` 的 `simulations.categories`。
- 2026-11 起整体改成磨砂玻璃风格，规格见 REDESIGN.md §0（优先于该文件其余冲突项）。
- 2026-11-27 起有亮色主题（"暖纸"风）和日/月切换按钮，默认深色（不跟随系统，用户 2026-11-27 改定），规格见 REDESIGN.md §0 的"亮色主题"。改样式时两套主题都要检查。
- TOOLKIT：首页显示"方法排行"卡（按项目 `stack:` 统计），完整列表在可展开的 Full toolkit 面板里。内容在 `_data/toolkit.yml`，每项按 `key` 自动链接到 `stack:` 里含这个 key 的仿真项目。项目页参数卡下方显示该项目的 `stack:`。工具和方法只写 ai-profile 里确认过或文件记载的，不凭印象加；某个项目用了什么，没有记录就不写进它的 `stack:`。
- 页脚右边有访问数（GoatCounter，`_config.yml` 的 `goatcounter_code`）和 "theme based on al-folio" 链接。
- In the field 照片区：首页只预览前 3 张，全部照片在单独页面 `/field/`（用户 2026-11-25 要求首页不要放太多照片）。`/field/` 底部有 "Beyond the lab" 生活照一栏，数据在 `_data/life.yml`、图片在 `assets/img/life/`，同样只放用户逐张选过的照片，不放家人、孩子、住处。数据在 `_data/field.yml`，只放用户逐张确认过的照片（照片里有他人）。图片去掉 EXIF/GPS、长边不超过 1600px，放在 `assets/img/field/`；原图在用户的照片库里，只读。
- “Outreach & teaching demos” 栏（用户 2026-12-23 要求加科普与教学演示栏目）：首页在 Simulations 之后，数据在 `_data/outreach.yml`，图片在 `assets/img/outreach/`。只放已经公开、能直接打开的演示；没有真正办过的科普活动、没有记录的参加人数，一律不写。
- `/scale/`（"My simulations, to scale"，用户 2026-12-24 看过预览后同意上线，首页放入口）：滚动驱动的缩放页，把有真实尺寸的仿真按同一比例画在一个画面里，首页在 Simulations 之前有入口卡。数据在 `_data/scale.yml`，素材在 `assets/scale/`，脚本 `assets/js/scale.js`。每个尺寸必须来自仿真数据、图上坐标轴或比例尺，并写进 `size_note`；没有真实尺寸的无量纲算例放进 `sizeless`，不要编一个尺寸。例外：蜻蜓按用户 2026-12-24 的要求，用真实蜻蜓的前翅长度（文献实测值）画进来，并在说明里写明算例本身无量纲。上线前用 `JEKYLL_ENV=production` 构建再检查，本地开发构建不经过压缩，看不到压缩造成的样式问题。
- Publications（用户 2026-11-27）：每篇论文左边放代表图（自己的模拟画面、graphical abstract 或 CC BY 论文图），下面放作者角色、IF、JCR 分区、SJR 分区和带日期的引用亮点。期刊指标在 `_data/journals.yml`，IF 用最新一版 JCR（每年 6 月发布后更新），没核实的 IF 不显示；单篇的图和亮点在 `_data/paper_impact.yml`。会议报告列表在 `_data/conferences.yml`。图片放 `assets/img/publications/`（`publication_preview/` 在 exclude 里，不会发布）。
- 首屏下方有学术指标面板（`_pages/about.md` 的 `impact`）：数字必须带快照日期和来源；快照超过 3 个月时提醒用户更新。Journal papers 只计研究论文（不含社论）。
- `/life/`（用户 2026-12-22）：生活化的 3D "周末小院"，独立静态页，不按 REDESIGN.md 的样式。用 Debra2559/3d-room-website 模板搭建，用户说明作者已同意，页面里的模板出处要保留。内容在 `life/index.html` 的 `site-content` 里，照片直接用 `assets/img/life/` 里已确认的图；有两个可切换的场景（用户 2026-12-22）：默认"周末小院"和"暖光书房"，右上角按钮或 `?room=study` 切换，书房在 `life/study.js`，它会把文案里的"院子"自动换成"书房"（改中文文案时两种说法的英文都要补）；小院的场景、物件和小人的外观在 `life/yard.js`（全部由代码生成，小人参考用户的动森角色，不用任天堂素材），足迹按国家分区（城市的 `region`，区名在 `regions`；一个城市多张照片用 `photos: [[路径, 说明], ..]`），互动在 `life/play.js`（小人走动、摇树掉旅行照片明信片、举铁），街机小游戏"红细胞快跑"在 `life/arcade.js`，"周末菜单"（`type: "menu"`，菜由用户定：烤羊肉串、炒粉丝、海蛎煎、清蒸 barramundi、玉米排骨汤、烤鸡翅；做好端到院子的餐桌上，没有照片的玉米排骨汤用 Blender 渲染图 `life/soup.jpg`，桌上那锅用同一场景导出的 `life/soup.bin` 和 `life/soup-top.jpg`）点菜后的下厨动画和菜的模型在 `life/cook.js`，唱片机（`type: "music"`，用户 2027-01-01 要求加）在 `life/music.js`：歌由用户定，歌单在 `site-content` 的 music 模块里，每首填 `title`、`artist`、`yt`（YouTube 编号，只用官方频道、允许嵌入的版本）、`color`，`note`（为什么喜欢）只写用户自己说的；仓库里不放音频文件、不写歌词，播放器画面要一直看得见、不小于 200×200、上面不盖东西；海岸线数据在 `life/land.js`（Natural Earth，只画陆地、不画国界），加新国家时要补一块区域数据；英文翻译在 `life/i18n.js`（默认中文，改中文内容要同步改英文）；位置只写到布里斯班。学术主页暂不加入口。
- 未确认的内容一律写成 `[占位]`，网页上不显示；整块没有内容就整块隐藏。不要编造论文、数据或经历。

## 内容规则（用户已确认）

- 每个仿真视频要写明出自哪篇论文；不确定出处时先问用户。已确认：二维塌陷流道（`collapsible-re`）出自 2021 年 JFM 论文，三维塌陷管（`collapsible-tube-3d`）出自 2024 年 Physics of Fluids 论文。
- 传热结果（热圆柱、狭窄流道）是博士期间的未发表工作：不在博士论文里，也没有发表成论文，只出现在早期 PPT 中。Re、Pr、Nu 等参数目前没有记录，页面不写数值，找到记录再补。
- 网站上的图（用户 2026-12-01）：以后放到网站上的图要做**深色背景**版，白色背景的版本只用于论文；现有的白底图先保留。AI 补充的做法（待用户确认）：底色用 `_sass/_variables.scss` 的 `$rh-media`（`#0d141c`），文字和坐标轴用浅色，同一份脚本出白底、深底两个版本；亮色主题里放图的底色是 `#e9e4dc`，深色图在亮色主题下也要看一眼；旧的白底图在改到那一页时再换。细节见 ai-profile `ai/figure-style.md` 第 9 条和“AI 补充的细节”。
- 奖项不写评审分数；经费不写金额。
- 不放公开的 CV PDF（用户 2026-11-27）：CV 只在申请工作时用，任何版本都不放进仓库，`_pages/cv.md` 的 `cv_pdf` 保持空，Download CV 按钮不显示。
- 涉及患者数据（如冠状动脉几何）或合作方设计（如机械心脏瓣膜）的内容，公开前先问用户；仓库里不写具体数据来源。
- 待办事项记在 [docs/TODO.md](docs/TODO.md)（不发布）。求职意向、申请过的岗位等私人信息不写进本仓库（仓库是公开的）。

## 工作方式

所有改动都按这个流程走，**不直接推送 `main`**：

1. **新分支**：从最新的 `main` 开一个新分支（`git pull` 后再 `git checkout -b <分支名>`）。
2. **本地预览**：用 docker compose 在 http://localhost:8080 预览，确认网站照常生成、改动的页面显示正常，并告诉用户该看哪个页面。
3. **PR**：推送分支，用 `gh pr create` 开 Pull Request。
4. **检查全部通过**：用 `gh pr checks` 等所有 GitHub Actions 检查通过（包括 Prettier 格式检查）。没通过就在同一分支上修好再推。
5. **检查通过后合并**：用户 2026-11-25 同意 Claude 自己合并它开的 PR。所有检查通过后直接合并，再把 PR 链接和上线内容告诉用户。照片等需要用户确认的内容，仍要先确认再放进 PR。

提交前用 Prettier 检查格式。CI 用的是 `package.json` 里锁定的版本（Prettier 3.1.1、Liquid 插件 1.4.0），不是最新版；本地用 Node 镜像在仓库里 `npm install --no-save` 后运行 `npx prettier . --check --end-of-line auto`（Windows 下文件是 CRLF 换行，需要这个参数）。`docs/redesign/` 在 `.prettierignore` 里，不格式化。

## 本地运行

不要用 Dev Container，使用仓库里的 `docker-compose.yml`：

```sh
docker compose up -d        # 启动
docker compose logs -f      # 查看构建日志
docker compose down         # 停止
```

预览地址：http://localhost:8080 。修改其他文件会自动重建；但 Windows 上的挂载收不到文件事件，**修改 `_config.yml` 后必须手动 `docker compose restart`**。

## 共享规则

所有仓库共用的规则见 `AGENTS.md`：开始前先同步远程；关于用户的事实以 ai-profile 为准；提交前运行声明检查；更正时找全所有副本；发现 AI 写错的内容记入 ai-profile 的错误日志。
