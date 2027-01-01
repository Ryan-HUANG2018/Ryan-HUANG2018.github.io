/* 中英文切换：默认中文，右上角按钮切换，选择记在浏览器里；也可以用 ?lang=en / ?lang=zh 直接指定。
   改中文内容时，记得在下面补上对应的英文。 */
"use strict";
window.I18N = (() => {
  const EN = {
    // 音乐
    "音乐": "Music", "院子里的唱片机": "The record player in the yard", "书房里的唱片机": "The record player in the study", "我喜欢的歌，慢慢往里加。": "Songs I like. More to come.", "任性": "Willful", "五月天": "Mayday", "电视剧《难哄》主题曲": "Theme song of the TV series The First Frost", "放这张": "Play", "停下": "Stop", "停": "Stop", "在 YouTube 打开 ↗": "Open on YouTube ↗", "去 YouTube 打开 ↗": "Open on YouTube ↗", "点一张唱片，放到这里": "Pick a record to play it here", "音乐由 YouTube 播放，点了才会连接。": "Music plays through YouTube, which loads only after you press play.", "YouTube 服务条款": "YouTube Terms of Service", "Google 隐私政策": "Google Privacy Policy", "正在放唱片…": "Dropping the needle…", "断了一下，正在接上…": "Lost the signal, reconnecting…", "再试一次": "Try again", "正在播放": "Now playing", "连不上 YouTube。有些地区打不开，可以换个网络再试。": "Can't reach YouTube. It is blocked in some regions; try another network.", "这首现在不能在这里放。": "This song can't be played here right now.",
    // 首页
    "hi，我是 Ryan，欢迎来我的周末小院 ↘": "hi, I'm Ryan. Come on in ↘",
    "下班以后，<mark>认真</mark>生活。": "Off the clock, <mark>all in</mark> on life.",
    "工作日算血流，周末做饭、举铁、折腾房子。点一点院子里的东西，看看工作以外的我。": "On weekdays I simulate blood flow. On weekends I cook, lift weights and fix up the house. Click things in the yard to see the rest of me.",
    "看看照片 →": "See photos →", "先认识我": "Meet me first", "欢迎来玩～": "Welcome!",
    "↖ 点点房间里的东西": "↖ Click the things in the yard", "↖ 点点院子里的东西，点地板可以走走": "↖ Click the things in the yard, or the floor to walk", "点一点上面的卡片": "Tap a card above",
    "布里斯班周末小院": "A weekend backyard in Brisbane", "切换白天/夜晚": "Switch day / night",
    // 栏目
    "关于": "About", "照片": "Photos", "足迹": "Travels", "工作日的我": "Weekdays", "联系": "Contact",
    // 关于
    "你好，我是 Ryan": "Hi, I'm Ryan", "住在布里斯班。工作日做流体计算，这个院子放工作以外的事。": "I live in Brisbane. On weekdays I do computational fluid dynamics; this yard is for everything else.",
    "做饭": "Cooking", "厨房": "kitchen", "举铁": "Lifting", "力量训练": "strength training", "装修": "Renovating", "家居改造": "home projects", "数码": "Gadgets", "日常科技": "everyday tech",
    "小档案": "Profile", "坐标": "Based in", "布里斯班": "Brisbane", "语言": "Languages", "中文 / English": "Chinese / English", "工作日": "Weekdays", "计算流体力学": "Computational fluid dynamics",
    // 照片
    "随手拍": "Snapshots", "相册": "Album", "昆士兰": "Queensland", "堪培拉": "Canberra", "海边和天空": "Sea and sky",
    "蓝花楹、码头、山顶日落，还有一块会笑的石头。": "Jacarandas, a pier, a hilltop sunset and a smiling rock.", "湖边、深空天线、清晨的山顶，还有一张西装自拍。": "A lakeside, a deep-space antenna, an early-morning hilltop and a selfie in a suit.",
    "蓝花楹季，2023": "Jacaranda season, 2023", "Wellington Point 码头，2023": "Wellington Point pier, 2023", "UQ 的笑脸石，2023": "The smiley rock at UQ, 2023", "Mount Tamborine 日落，2023": "Sunset at Mount Tamborine, 2023",
    "Lake Burley Griffin，2018": "Lake Burley Griffin, 2018", "深空通信中心的天线，2018": "Antenna at the Deep Space Communication Complex, 2018", "从 Mount Ainslie 看堪培拉，2021": "Canberra from Mount Ainslie, 2021",
    "大洋路，2022": "Great Ocean Road, 2022", "Kiama，2023": "Kiama, 2023", "日落，2023": "Sunset, 2023",
    // 足迹
    "去过的地方": "Places I've been", "悉尼": "Sydney", "大洋路": "Great Ocean Road", "西雅图": "Seattle", "洛杉矶": "Los Angeles", "圣迭戈": "San Diego", "深圳": "Shenzhen", "广州": "Guangzhou", "上海": "Shanghai", "南京": "Nanjing", "常州": "Changzhou", "杭州": "Hangzhou", "青岛": "Qingdao", "日照": "Rizhao", "大连": "Dalian",
    "广东": "Guangdong", "江苏": "Jiangsu", "浙江": "Zhejiang", "山东": "Shandong", "辽宁": "Liaoning",
    "北京": "Beijing", "墨尔本": "Melbourne", "墨尔本和大洋路": "Melbourne and the Great Ocean Road", "国内": "Around China", "美国西岸": "US West Coast",
    "星海湾大桥，2023": "Xinghai Bay Bridge, 2023", "南航校园的湖面日落，2010": "Sunset over the lake, NUAA campus, 2010", "南航的梧桐大道，2012": "Avenue of plane trees at NUAA, 2012", "雪后的街道，2023": "Street after the snow, 2023", "莲花山上看市民中心，2023": "Civic Center from Lianhua Hill, 2023", "Goodwill Bridge 上看河，2023": "The river from Goodwill Bridge, 2023", "河边的晚霞，2023": "Dusk by the river, 2023", "白沙滩上跳起来，2018": "Jumping on the white sand, 2018", "傍晚的天际线，2022": "Skyline in the late afternoon, 2022", "弗林德斯街车站，2023": "Flinders Street Station, 2023", "丹顿农山看日落，2023": "Sunset from the Dandenong Ranges, 2023", "菲利普岛的 Nobbies，2023": "The Nobbies, Phillip Island, 2023", "Apollo Bay，2022": "Apollo Bay, 2022", "十二门徒石，2022": "The Twelve Apostles, 2022", "山顶日落，2018": "Hilltop sunset, 2018", "坐在山顶看城市，2017": "On a hill above the city, 2017", "穿西装对镜自拍，2017": "Mirror selfie in a suit, 2017", "派克市场，2019": "Pike Place Market, 2019", "圣迭戈老城，2020": "Old Town San Diego, 2020",
    "大本营": "Home base", "Mount Ainslie，2021": "Mount Ainslie, 2021", "圣诞节，2018": "Christmas, 2018", "礁石海岸，2023": "Rocky coast, 2023", "海岸线，2022": "Coastline, 2022", "太空针塔，2019": "Space Needle, 2019", "湖人比赛，2020": "Lakers game, 2020", "棕榈树下，2020": "Under the palms, 2020", "清华深圳国际研究生院，2023": "Tsinghua Shenzhen International Graduate School, 2023",
    "足迹地图": "Travel map", "个地方": " places", "张照片": " photos", "点国家放大，再点城市看明信片": "Click a country to zoom in, then a place for its postcard", "全部": "All", "中国": "China", "澳大利亚": "Australia", "美国": "USA", "上一张": "Previous photo", "下一张": "Next photo", "明信片": "Postcard", "旅途相册": "Travel album", "城市索引": "Places",
    // 工作日 / 联系
    "论文、模拟动画和学术报告都在另一个网站。": "My papers, simulation videos and talks live on another site.", "学术主页": "Academic homepage", "自己做的模拟动画": "Simulation videos I made", "打开 ↗": "Open ↗",
    "给我写信": "Write to me", "你好！\n谢谢来院子里坐坐。\n想聊做饭、旅行或者别的，都可以找我。": "Hi!\nThanks for stopping by the yard.\nHappy to chat about cooking, travel or anything else.", "工作相关": "Work",
    "这个小站用": "This site is built with the", "模板搭建，作者 Debra。3D 引擎是 three.js（MIT）。": "template by Debra. 3D engine: three.js (MIT).",
    // 书房（study.js 会把上面这些句子里的"院子"换成"书房"）
    "hi，我是 Ryan，欢迎来我的暖光书房 ↘": "hi, I'm Ryan. Come on in ↘",
    "工作日算血流，周末做饭、举铁、折腾房子。点一点书房里的东西，看看工作以外的我。": "On weekdays I simulate blood flow. On weekends I cook, lift weights and fix up the house. Click things in the study to see the rest of me.",
    "↖ 点点书房里的东西，点地板可以走走": "↖ Click the things in the study, or the floor to walk", "暖光书房": "A candlelit study",
    "住在布里斯班。工作日做流体计算，这个书房放工作以外的事。": "I live in Brisbane. On weekdays I do computational fluid dynamics; this study is for everything else.",
    "你好！\n谢谢来书房里坐坐。\n想聊做饭、旅行或者别的，都可以找我。": "Hi!\nThanks for stopping by the study.\nHappy to chat about cooking, travel or anything else.",
    "去小院": "Yard", "去书房": "Study", "切换到周末小院": "Go to the weekend yard", "切换到暖光书房": "Go to the study", "正在点蜡烛…": "Lighting the candles…",
    // 小游戏和互动
    "红细胞快跑": "Red Cell Run", "声音：关": "Sound: off", "声音：开": "Sound: on", "关闭游戏": "Close the game", "你是一颗红细胞，顺着血流往前跑。": "You are a red blood cell, carried along by the flow.",
    "收集蓝色的氧气，躲开黄色斑块和带刺的血小板团。待在血管中间流得更快，窄的地方会突然加速。": "Collect the blue oxygen. Avoid the yellow plaque and the spiky platelet clumps. The middle of the vessel is faster, and narrow spots speed you up.",
    "手指或鼠标上下移动，也可以用 ↑ ↓ 键。": "Move your finger or mouse up and down, or use the ↑ ↓ keys.", "开始": "Start", "得分": "Score", "流速": "Flow", "新纪录！": "New best!", "最高分": "Best", "再来一局": "Play again",
    "管道变窄时流量不变，所以窄的地方流得更快。": "The same amount of blood has to pass, so it moves faster where the vessel is narrow.", "血管里中间的血流最快，贴着管壁的最慢。": "Blood moves fastest in the middle of a vessel and slowest at the wall.", "成熟的红细胞没有细胞核，平均能活 120 天左右。": "A mature red blood cell has no nucleus and lives for about 120 days.",
    "玩一局": "Play", "沙沙沙……": "Rustle, rustle…", "花瓣雨！": "Petal rain!", "再摇一下试试？": "Shake it again?", "咦，掉下来一张明信片！": "Oh, a postcard fell out!", "收工！": "Done!", 
    // 做饭
    "周末菜单": "The weekend menu", "周末常做的几道菜。点一道，我去做。": "A few things I often cook at the weekend. Pick one and I'll make it.", "点这道菜": "Order this", "去小院做这道菜": "Cook this in the yard",
    "烤羊肉串": "Lamb skewers", "炭火小圆炉，一次烤一整圈。": "A small round charcoal grill, filled edge to edge.", "2023 年 8 月，布里斯班": "Brisbane, August 2023", "烤羊肉串 · 2023 年 8 月，布里斯班": "Lamb skewers · Brisbane, August 2023",
    "炒粉丝": "Stir-fried glass noodles", "虾仁、鸡蛋、胡萝卜丝，一大盘。": "Prawns, egg and shredded carrot, one big plate.", "海蛎煎": "Oyster omelette", "闽南的家常味道。": "A home-style dish from southern Fujian.", "2023 年 12 月，泉州": "Quanzhou, December 2023", "海蛎煎 · 2023 年 12 月，泉州": "Oyster omelette · Quanzhou, December 2023",
    "好嘞，马上做！": "Coming right up!", "别急，一道一道来。": "One dish at a time!", "等一下，正在做菜。": "Hang on, I'm cooking.", "先串肉。": "Skewer the meat first.", "撒点孜然。": "A bit of cumin.", "先泡粉丝。": "Soak the noodles first.", "大火快炒。": "High heat, quick toss.", "下海蛎。": "In go the oysters.", "等它煎到焦黄。": "Wait until it browns.",
    "清蒸 barramundi": "Steamed barramundi", "葱花、姜丝，淋上豉油。": "Spring onion, ginger and a pour of soy sauce.", "玉米排骨汤": "Corn and pork rib soup", "玉米和排骨，小火慢慢炖。": "Corn and pork ribs, simmered slowly.", "烤鸡翅": "Roast chicken wings", "一烤就是满满一大盘。": "Always a full tray at a time.", "2023 年 11 月，布里斯班": "Brisbane, November 2023", "烤鸡翅 · 2023 年 11 月，布里斯班": "Roast chicken wings · Brisbane, November 2023",
    "葱姜铺好。": "Ginger and spring onion on top.", "水开了，上锅蒸。": "Water's boiling. Into the steamer.", "排骨先焯水。": "Blanch the ribs first.", "小火慢慢炖。": "Low heat, no rush.", "先腌入味。": "Let them marinate first.", "烤到两面焦香。": "Roast until both sides brown.",
    "菜齐了，开饭！": "That's everything. Let's eat!", "再来一份！": "Another round!", "坐下一起吃吧。": "Sit down and dig in.", "还没上菜，去灶台点一道。": "Nothing on the table yet. Order something at the stove.", "上菜！点一下看照片。": "It's ready! Click it to see the photo.",
    // 加载
    "正在布置房间…": "Setting up the yard…", "正在布置小院…": "Setting up the yard…", "正在请 3D 引擎…": "Loading the 3D engine…", "快好了…": "Almost there…"
  };
  const q = (location.search.match(/[?&]lang=(en|zh)\b/) || [])[1]; let saved = null; try { saved = localStorage.getItem("life-lang"); if (q) localStorage.setItem("life-lang", q); } catch (e) {}
  const lang = q || (saved === "en" ? "en" : "zh"), en = lang === "en";
  const tr = s => { if (Object.prototype.hasOwnProperty.call(EN, s)) return EN[s]; const t = s.trim(); return t && Object.prototype.hasOwnProperty.call(EN, t) ? s.replace(t, () => EN[t]) : s; };
  const deep = o => typeof o === "string" ? tr(o) : Array.isArray(o) ? o.map(deep) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, deep(v)])) : o;
  document.documentElement.lang = en ? "en" : "zh-CN"; document.documentElement.classList.toggle("en", en);
  if (en && window.SITE) { window.SITE = deep(window.SITE); (window.SITE.modules || []).forEach(m => { m.en = ""; }); }
  const text = n => { const s = n.nodeValue, t = / · $/.test(s) && n.parentElement && n.parentElement.className === "eyebrow" ? s.replace(/ · $/, "") : tr(s); if (t !== s) n.nodeValue = t; };
  const walk = r => { if (r.nodeType === 3) return text(r); if (r.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(r.tagName)) return; ["aria-label", "alt", "title"].forEach(a => { const v = r.getAttribute(a); if (v && tr(v) !== v) r.setAttribute(a, tr(v)); }); r.childNodes.forEach(walk); };
  if (en) { walk(document.body); new MutationObserver(l => l.forEach(m => m.type === "characterData" ? text(m.target) : m.addedNodes.forEach(walk))).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  const b = document.createElement("button"); b.type = "button"; b.id = "langbtn"; b.className = "langbtn"; b.textContent = en ? "中文" : "EN"; b.setAttribute("aria-label", en ? "切换到中文" : "Switch to English"); b.lang = en ? "zh-CN" : "en";
  b.onclick = () => { const to = en ? "zh" : "en"; try { localStorage.setItem("life-lang", to); } catch (e) {} const u = new URL(location.href), p = document.querySelector("#panel.open") && window.__openPanel; u.searchParams.set("lang", to); p ? u.searchParams.set("open", p) : u.searchParams.delete("open"); location.replace(u); };
  document.querySelector(".tools").prepend(b);
  return { lang, tr };
})();
