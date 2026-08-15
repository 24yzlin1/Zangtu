import { Router } from "express";
import { buildResponseJson } from "./utility.js";

const libraryCategories = [
  {
    name: "壁画",
    tibetan: "དྲི་བའི་རི་མོ་",
    description:
      "西藏壁画是藏传佛教艺术的重要组成部分，多见于寺院经堂、佛殿、转经廊道。壁画以矿物颜料绘制于墙壁之上，内容涵盖佛传故事、曼荼罗、护法神祇、历史场景等。古格王朝遗址的壁画尤以线条流畅、色彩绚丽著称，是西藏壁画艺术的巅峰之作。",
    image: "🖼️",
    highlights: ["矿物颜料", "曼荼罗", "古格遗址", "数百年不褪"],
    table: [
      { type: "category", data: "绘画" },
      { type: "region", data: "各大寺院" },
    ],
    category: "art",
    targetId: "",
  },
  {
    name: "造像艺术",
    tibetan: "སྐུ་རྟེན་",
    description:
      "西藏造像艺术融合了印度、尼泊尔、汉地及本土审美，形成独特的雪域风格。造像材质包括金、银、铜、木、泥、酥油等，工艺涵盖铸造、锤揲、錾刻、鎏金、彩绘。大昭寺的觉沃佛、扎什伦布寺的强巴佛，都是西藏造像艺术的不朽杰作。",
    image: "🗿",
    highlights: ["鎏金工艺", "锤揲技法", "觉沃佛", "强巴佛"],
    table: [
      { type: "category", data: "雕塑" },
      { type: "region", data: "全西藏" },
    ],
    category: "art",
    targetId: "",
  },
  {
    name: "建筑艺术",
    tibetan: "ཁང་ཆེན་",
    description:
      "西藏建筑以藏式碉房、寺院经堂、佛塔为代表，融合了实用与信仰的双重追求。布达拉宫是世界上海拔最高、规模最大的宫堡式建筑群，集宫殿、寺院、城堡于一体，被誉为「世界屋脊的明珠」。藏式建筑注重色彩、比例与光影的和谐，极具视觉震撼力。",
    image: "🏛️",
    highlights: ["布达拉宫", "碉房结构", "红白两色", "金顶流光"],
    table: [
      { type: "category", data: "建筑" },
      { type: "region", data: "全西藏" },
    ],
    category: "art",
    targetId: "",
  },
  {
    name: "服饰艺术",
    tibetan: "ཆས་གོས་",
    description:
      "藏族服饰以色彩鲜艳、装饰繁复著称，不同地区、不同身份有着独特的穿戴规范。拉萨藏装以「邦典」围裙为特色，安多藏装以「色勒」皮袍为标志，康巴藏装则以「嘎乌」银饰为亮点。藏服上的氆氇、珊瑚、绿松石、蜜蜡等装饰，既是身份的象征，也是流动的财富。",
    image: "👘",
    highlights: ["邦典围裙", "嘎乌银饰", "氆氇工艺", "绿松石"],
    table: [
      { type: "category", data: "服饰" },
      { type: "region", data: "全西藏" },
    ],
    category: "art",
    targetId: "",
  },
  {
    name: "金属工艺",
    tibetan: "ལྕགས་རིགས་",
    description:
      "西藏金属工艺历史悠久，以金银铜铁为原料，制作佛像、法器、供具、盔甲等。日喀则的扎西吉彩是西藏著名的金银匠村，世代传承錾刻、鎏金、镶嵌等绝技。藏式金属工艺造型独特、纹饰精美，将实用性与艺术性完美融合，是西藏工匠精神的极致体现。",
    image: "⚱️",
    highlights: ["扎西吉彩", "錾刻技法", "鎏金工艺", "法器制作"],
    table: [
      { type: "category", data: "工艺" },
      { type: "region", data: "日喀则、昌都" },
    ],
    category: "art",
    targetId: "",
  },
  {
    name: "藏历新年",
    tibetan: "ལོ་གསར་",
    description:
      "藏历新年是西藏最重要的传统节日，相当于汉族的春节。家家户户打扫房屋、制作「切玛」五谷斗、炸「卡赛」油果子，亲友间互献哈达、互道「扎西德勒」。除夕夜要喝「古突」面疙瘩汤，寓意驱除旧年晦气，迎接新年吉祥。",
    image: "🏔️",
    highlights: ["驱鬼仪式", "换经幡", "锅庄舞会", "赛马节"],
    table: [
      { type: "time", data: "藏历正月初一（约公历2-3月）" },
      { type: "region", data: "全西藏" },
    ],
    category: "festivals",
    targetId: "",
  },
  {
    name: "雪顿节",
    tibetan: "ཞོ་སྟོན་",
    description:
      "雪顿节意为「酸奶宴」，是西藏最具活力的节日。传统上藏传佛教僧侣结束夏季安居后出寺，民众以酸奶供奉并邀请其观赏藏戏。如今雪顿节已成为集藏戏汇演、晒佛仪式、马术表演、商贸集市于一体的全民狂欢。",
    image: "🎭",
    highlights: ["哲蚌寺晒佛", "藏戏汇演", "酸奶品尝", "过林卡"],
    table: [
      { type: "time", data: "藏历六月三十日（约公历8月）" },
      { type: "region", data: "拉萨、日喀则" },
    ],
    category: "festivals",
    targetId: "",
  },
  {
    name: "望果节",
    tibetan: "འོང་སྐོར་",
    description:
      "望果节是西藏农耕地区庆祝丰收的传统节日。「望」意为「田地」，「果」意为「转圈」，节日期间人们手持麦穗、背着经书，绕田间巡游祈福。同时举行赛马、射箭、举石头、唱藏戏等竞技活动，场面热烈壮观。",
    image: "🌾",
    highlights: ["转田祈福", "赛马射箭", "对歌饮酒", "民间竞技"],
    table: [
      { type: "time", data: "藏历七月（约公历8-9月）" },
      { type: "region", data: "雅鲁藏布江中游谷地" },
    ],
    category: "festivals",
    targetId: "",
  },
  {
    name: "燃灯节",
    tibetan: "དགའ་ལྡན་ལྔ་མཆོད་",
    description:
      "燃灯节是为纪念藏传佛教格鲁派创始人宗喀巴大师圆寂而设立。届时拉萨八廓街、大昭寺及各大寺院点燃万千酥油灯，灯火如星海般璀璨。信众口诵六字真言，转经祈福，场面庄严肃穆，极具感染力。",
    image: "🪔",
    highlights: ["万盏酥油灯", "念诵祈愿", "转经朝拜", "法会诵经"],
    table: [
      { type: "time", data: "藏历十月二十五日（约公历12月）" },
      { type: "region", data: "拉萨及各大寺院" },
    ],
    category: "festivals",
    targetId: "",
  },
  {
    name: "萨嘎达瓦节",
    tibetan: "ས་ག་ཟླ་བ་",
    description:
      "萨嘎达瓦节是藏传佛教中最神圣的月份，相传释迦牟尼佛诞生、成道、涅槃均在藏历四月。信众在此期间转经、诵经、布施、放生，尤以藏历四月十五日「萨嘎达瓦」最为隆重，拉萨转经队伍绵延数公里，蔚为壮观。",
    image: "🙏",
    highlights: ["转经祈福", "施舍布施", "放生仪式", "燃灯诵经"],
    table: [
      { type: "time", data: "藏历四月（约公历5-6月）" },
      { type: "region", data: "拉萨为主" },
    ],
    category: "festivals",
    targetId: "",
  },
  {
    name: "唐卡",
    tibetan: "ཐང་ཀ་",
    description:
      "唐卡是藏传佛教特有的卷轴画，以矿物颜料绘制于棉布或丝绢之上，内容涵盖佛本生故事、曼荼罗、历史人物等。唐卡绘制工序繁复，从绷布、打磨、打稿到勾线、上色、开眼，每一步都需虔诚专注，是修行也是艺术。",
    image: "🎨",
    highlights: ["矿物颜料", "金线勾勒", "开眼仪式", "千年不褪色"],
    table: [
      { type: "category", data: "传统美术" },
      { type: "region", data: "全西藏" },
    ],
    category: "heritage",
    targetId: "",
  },
  {
    name: "藏戏",
    tibetan: "འཆམ་",
    description:
      "藏戏是西藏最古老的戏剧形式，起源于14世纪唐东杰布为建桥募资而创。藏戏以面具与服饰见长，唱腔高亢悠远，表演融合舞蹈、说唱与杂技。雪顿节期间，藏戏是必不可少的重头戏，八大藏戏轮流上演，延续数百年不衰。",
    image: "🎭",
    highlights: ["蓝面具", "铁棒铃", "八大藏戏", "广场演出"],
    table: [
      { type: "category", data: "传统戏剧" },
      { type: "region", data: "拉萨、日喀则、山南" },
    ],
    category: "heritage",
    targetId: "",
  },
  {
    name: "藏医药",
    tibetan: "བོད་སྨན་",
    description:
      "藏医药是中华民族医学宝库中的瑰宝，已有两千余年历史。《四部医典》是其经典著作，系统阐述了人体生理、病理、诊断与治疗。藏医药注重「三因」平衡（隆、赤巴、培根），以矿物药、植物药、动物药入方，在高原病、慢性病领域有独特疗效。",
    image: "🌿",
    highlights: ["四部医典", "三因学说", "水银洗炼", "珍宝藏药"],
    table: [
      { type: "category", data: "传统医药" },
      { type: "region", data: "全西藏" },
    ],
    category: "heritage",
    targetId: "",
  },
  {
    name: "酥油花",
    tibetan: "མར་བཅུས་",
    description:
      "酥油花是藏传佛教寺院艺术的瑰宝，以酥油为主要原料，糅合矿物颜料，手工捏塑成佛像、花卉、人物等。酥油花制作需在寒冬进行，艺僧将手浸入冰水中降温后捏制，以保持酥油不化。作品精美绝伦，但一见阳光便会融化，是「刹那永恒」的极致艺术。",
    image: "🌸",
    highlights: ["冰水捏制", "矿物染色", "寺院供奉", "昙花一现"],
    table: [
      { type: "category", data: "传统美术" },
      { type: "region", data: "拉萨、日喀则" },
    ],
    category: "heritage",
    targetId: "",
  },
  {
    name: "格萨尔史诗",
    tibetan: "གེ་སར་རྒྱལ་པོའི་སྒྲུང་",
    description:
      "《格萨尔》是世界上篇幅最长的英雄史诗，讲述了岭国国王格萨尔降妖伏魔、抑强扶弱、统一高原的传奇故事。这部史诗由民间艺人口传心授，唱诵数千载，被誉为「东方的荷马史诗」。2009年入选联合国人类非物质文化遗产代表作名录。",
    image: "⚔️",
    highlights: ["世界最长史诗", "口传心授", "仲肯艺人", "英雄传奇"],
    table: [
      { type: "category", data: "民间文学" },
      { type: "region", data: "那曲、昌都" },
    ],
    category: "heritage",
    targetId: "",
  },
  {
    name: "松赞干布",
    tibetan: "སྲོང་བཙན་སྒམ་པོ་",
    description:
      "松赞干布是吐蕃王朝的第三十三代赞普，西藏历史上最伟大的君主之一。他统一青藏高原，建立吐蕃王朝，创制藏文，颁布法典，迎娶唐朝文成公主和尼泊尔赤尊公主，修建大昭寺、小昭寺，奠定了藏传佛教在西藏的根基。他被后世尊为「观音菩萨化身」，是西藏文明的重要奠基人。",
    image: "👑",
    highlights: ["统一高原", "创制藏文", "迎娶文成公主", "修建大昭寺"],
    table: [
      { type: "era", data: "公元7世纪" },
      { type: "region", data: "拉萨" },
    ],
    category: "stories",
    targetId: "",
  },
  {
    name: "仓央嘉措",
    tibetan: "ཚངས་དབྱངས་རྒྱ་མཚོ་",
    description:
      "仓央嘉措是藏传佛教格鲁派第六世达赖喇嘛，也是西藏最富传奇色彩的诗僧。他的诗歌以情诗为表、佛法为里，在雪域高原流传甚广。「世间安得双全法，不负如来不负卿」成为无数人心中西藏最柔软的文化符号。他短暂而波澜的一生，至今仍是西藏文化中最为动人的篇章之一。",
    image: "📜",
    highlights: ["传世情诗", "传奇人生", "雪域诗魂", "文化符号"],
    table: [
      { type: "era", data: "公元17-18世纪" },
      { type: "region", data: "拉萨" },
    ],
    category: "stories",
    targetId: "",
  },
  {
    name: "阿沛·阿旺晋美",
    tibetan: "ང་ཕོད་ངག་དབང་འཇིགས་མེད་",
    description:
      "阿沛·阿旺晋美是西藏近现代史上的重要人物，曾担任西藏地方政府噶伦。在1951年西藏和平解放过程中，他作为西藏地方政府首席全权代表，与中央政府签署《十七条协议》，为西藏的和平解放与发展作出了历史性贡献。他毕生致力于西藏的民族团结与社会进步，深受人民敬重。",
    image: "🤝",
    highlights: ["和平解放", "十七条协议", "民族团结", "社会进步"],
    table: [
      { type: "era", data: "公元20世纪" },
      { type: "region", data: "拉萨" },
    ],
    category: "stories",
    targetId: "",
  },
  {
    name: "牧民的坚守",
    tibetan: "འབྲོག་པའི་སྲོལ་",
    description:
      "在那曲的羌塘草原、阿里的无人区深处，有一群世代逐水草而居的牧民。他们与牦牛为伴、与风雪为邻，守护着西藏最古老的生活方式。黑帐篷里的牛粪火、转经筒的嗡嗡声、黄昏时分的牧歌……他们在现代化的浪潮中坚守着祖辈传承的游牧文化，这是高原上最朴素也最动人的故事。",
    image: "🐏",
    highlights: ["游牧传承", "黑帐篷", "牦牛文化", "高原守护"],
    table: [
      { type: "era", data: "当代" },
      { type: "region", data: "那曲、阿里" },
    ],
    category: "stories",
    targetId: "",
  },
  {
    name: "唐卡画师的修行",
    tibetan: "ཐང་ཀའི་རི་མོ་མཁན་",
    description:
      "在拉萨的八廓街深处、在日喀则的扎寺脚下，有一群唐卡画师用一生践行着修行。他们从8岁学画，40岁方算出师，每一幅唐卡都是身、口、意三密的供养。颜料是亲手研磨的矿物，金线是虔诚勾勒的佛光，开眼仪式要选吉日、诵真言。他们是艺术家，更是修行者——用笔尖供奉信仰，用色彩描绘天堂。",
    image: "🎨",
    highlights: ["修行即作画", "矿物颜料", "开眼仪式", "一生一画"],
    table: [
      { type: "era", data: "当代" },
      { type: "region", data: "拉萨、日喀则" },
    ],
    category: "stories",
    targetId: "",
  },
] as const;

const guideTabs = [
  {
    category: "prepare",
    name: "行前准备",
  },
  {
    category: "transport",
    name: "交通出行",
  },
  {
    category: "culture",
    name: "文化礼仪",
  },
  {
    category: "life",
    name: "食宿生活",
  },
  {
    category: "skill",
    name: "旅行技巧",
  },
] as const;

const guideItems = [
  {
    category: "altitude",
    title: "高原反应应对",
    tags: ["健康", "安全", "必备知识"],
    description:
      "如何预防和应对高原反应？从行前准备、药物建议到应急处理，一文读懂。",
    tab: "prepare",
  },
  {
    category: "season",
    title: "最佳旅行季节",
    tags: ["季节", "气候", "最佳时间"],
    description:
      "西藏四季各具特色，哪个月份最适合你的旅行主题？详尽的季节指南帮你决策。",
    tab: "prepare",
  },
  {
    category: "budget",
    title: "预算规划",
    tags: ["预算", "经济", "花费"],
    description:
      "从交通、住宿、餐饮到门票，西藏旅行到底要花多少钱？不同档位的预算参考。",
    tab: "prepare",
  },
  {
    category: "packing",
    title: "行前准备清单",
    tags: ["打包", "装备", "衣物"],
    description: "证件、衣物、药品、装备……一份超详细的西藏旅行打包清单。",
    tab: "prepare",
  },
  {
    category: "train",
    title: "进出西藏交通指南",
    tags: ["飞机", "火车", "自驾"],
    description: "飞机、火车、自驾……不同方式进藏的优劣势对比与详细攻略。",
    tab: "transport",
  },
  {
    category: "local",
    title: "区内交通出行",
    tags: ["包车", "班车", "拼车"],
    description: "包车、班车、拼车……在西藏如何高效又经济地出行？",
    tab: "transport",
  },
  {
    category: "etiquette",
    title: "藏地礼仪与文化",
    tags: ["礼仪", "文化", "尊重"],
    description:
      "进入寺庙、拜访民居、拍照礼仪……尊重当地文化，做有温度的旅行者。",
    tab: "culture",
  },
  {
    category: "taboo",
    title: "藏地禁忌与文化常识",
    tags: ["禁忌", "习俗", "文化"],
    description: "那些你必须了解的藏地文化禁忌和日常习俗，避免无意间冒犯。",
    tab: "culture",
  },
  {
    category: "food",
    title: "藏地美食指南",
    tags: ["美食", "藏餐", "特色"],
    description: "糌粑、酥油茶、牦牛肉、甜茶……哪些值得尝？去哪吃最正宗？",
    tab: "life",
  },
  {
    category: "stay",
    title: "西藏住宿选择",
    tags: ["住宿", "酒店", "民宿"],
    description: "从星级酒店到藏式民宿，不同预算和偏好的住宿推荐。",
    tab: "life",
  },
  {
    category: "photo",
    title: "摄影攻略",
    tags: ["摄影", "机位", "器材"],
    description:
      "西藏是摄影天堂，从器材选择、最佳机位到人文拍摄技巧，助你拍出大片。",
    tab: "skill",
  },
  {
    category: "shopping",
    title: "购物指南",
    tags: ["购物", "特产", "纪念品"],
    description: "唐卡、藏药、手工艺品……在西藏买什么？怎么辨别真假？",
    tab: "skill",
  },
] as const;

export const libraryRouter = Router();

libraryRouter.get("/", (req, res) =>
  res.json(
    buildResponseJson(
      libraryCategories.filter(
        ({ category }) => category === req.query.category,
      ),
    ),
  ),
);

export const guideRouter = Router();

guideRouter.get("/tabs", (req, res) => res.json(buildResponseJson(guideTabs)));

guideRouter.get("/", (req, res) =>
  res.json(
    buildResponseJson(
      guideItems.filter(
        ({ tab }) =>
          !req.query.tab || req.query.tab === "all" || req.query.tab === tab,
      ),
    ),
  ),
);
