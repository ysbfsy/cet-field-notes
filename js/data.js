/* ==========================================================================
   CET Field Notes — static learning content
   In a production app this module would be replaced by API responses.
   ========================================================================== */
(function (window) {
  "use strict";

  var nav = [
    { id: "dashboard", index: "01", label: "学习概览", en: "Overview", icon: "home" },
    { id: "vocabulary", index: "02", label: "词汇闪卡", en: "Vocabulary", icon: "book" },
    { id: "listening", index: "03", label: "听力精练", en: "Listening", icon: "headphones" },
    { id: "reading", index: "04", label: "阅读精读", en: "Reading", icon: "reading" },
    { id: "writing", index: "05", label: "写作工坊", en: "Writing", icon: "pen" }
  ];

  var vocabulary = [
    {
      word: "ubiquitous",
      phonetic: "/juːˈbɪkwɪtəs/",
      pos: "adj.",
      meaning: "无处不在的；普遍存在的",
      example: "Smartphones have become ubiquitous in modern life.",
      exampleCn: "智能手机在现代生活中已经无处不在。",
      collocation: "ubiquitous presence / ubiquitous technology",
      hook: "ubi（where）+ que（every）→ 每个地方都有",
      level: "CET-6",
      tag: "高频"
    },
    {
      word: "resilient",
      phonetic: "/rɪˈzɪliənt/",
      pos: "adj.",
      meaning: "有韧性的；能迅速恢复的",
      example: "Children are often more resilient than adults expect.",
      exampleCn: "孩子往往比大人以为的更有复原力。",
      collocation: "resilient economy / resilient community",
      hook: "re（back）+ salire（jump）→ 弹回来",
      level: "CET-6",
      tag: "写作"
    },
    {
      word: "deteriorate",
      phonetic: "/dɪˈtɪəriəreɪt/",
      pos: "v.",
      meaning: "恶化；退化",
      example: "Her health deteriorated rapidly after the surgery.",
      exampleCn: "手术后她的健康状况迅速恶化。",
      collocation: "deteriorating conditions / deteriorate sharply",
      hook: "de（down）+ terior（worse）→ 一路变差",
      level: "CET-6",
      tag: "阅读"
    },
    {
      word: "advocate",
      phonetic: "/ˈædvəkeɪt/",
      pos: "v. / n.",
      meaning: "提倡，拥护；拥护者",
      example: "Many educators advocate a more flexible approach to assessment.",
      exampleCn: "许多教育工作者提倡更灵活的评估方式。",
      collocation: "strongly advocate / a passionate advocate",
      hook: "ad（to）+ voc（voice）→ 为其发声",
      level: "CET-4",
      tag: "高频"
    },
    {
      word: "inevitable",
      phonetic: "/ɪnˈevɪtəbl/",
      pos: "adj.",
      meaning: "不可避免的；必然发生的",
      example: "Some degree of uncertainty is inevitable in research.",
      exampleCn: "研究中存在一定程度的不确定性是不可避免的。",
      collocation: "inevitable consequence / almost inevitable",
      hook: "in（not）+ evit（avoid）+ able → 躲不掉的",
      level: "CET-4",
      tag: "写作"
    },
    {
      word: "comprehensive",
      phonetic: "/ˌkɒmprɪˈhensɪv/",
      pos: "adj.",
      meaning: "全面的；综合的",
      example: "The report offers a comprehensive review of the policy.",
      exampleCn: "这份报告对该政策进行了全面回顾。",
      collocation: "comprehensive analysis / comprehensive reform",
      hook: "com（together）+ prehend（grasp）→ 全都抓住",
      level: "CET-4",
      tag: "高频"
    },
    {
      word: "skeptical",
      phonetic: "/ˈskeptɪkl/",
      pos: "adj.",
      meaning: "怀疑的；持保留态度的",
      example: "Economists remain skeptical about the forecast.",
      exampleCn: "经济学家对这份预测仍持怀疑态度。",
      collocation: "deeply skeptical / be skeptical of",
      hook: "skept（examine）→ 先审视，再相信",
      level: "CET-6",
      tag: "态度题"
    },
    {
      word: "exacerbate",
      phonetic: "/ɪɡˈzæsəbeɪt/",
      pos: "v.",
      meaning: "使恶化；加剧",
      example: "The new tax could exacerbate existing inequalities.",
      exampleCn: "新税可能加剧现有的不平等。",
      collocation: "exacerbate the problem / exacerbate tensions",
      hook: "ex（out）+ acerb（bitter）→ 变得更苦",
      level: "CET-6",
      tag: "阅读"
    },
    {
      word: "compelling",
      phonetic: "/kəmˈpelɪŋ/",
      pos: "adj.",
      meaning: "令人信服的；引人入胜的",
      example: "She made a compelling case for reform.",
      exampleCn: "她为改革提出了令人信服的论据。",
      collocation: "compelling evidence / compelling reason",
      hook: "compel（force）→ 有说服力到让人无法反驳",
      level: "CET-6",
      tag: "写作"
    },
    {
      word: "coherent",
      phonetic: "/kəʊˈhɪərənt/",
      pos: "adj.",
      meaning: "连贯的；条理清楚的",
      example: "A good essay should present a coherent argument.",
      exampleCn: "一篇好文章应该呈现连贯的论证。",
      collocation: "coherent narrative / coherent structure",
      hook: "co（together）+ haer（stick）→ 粘在一起",
      level: "CET-4",
      tag: "写作"
    }
  ];

  var listening = {
    code: "LISTENING / 03",
    section: "Section C · Lecture",
    title: "The Hidden Life of Urban Trees",
    subtitle: "城市树木的隐形价值",
    duration: 42,
    accent: "#d8f24b",
    transcript:
      "Good morning, everyone. Today I want to talk about something we often take for granted: the trees that line our city streets. A single mature tree can absorb as much as forty pounds of pollutants each year. More importantly, it provides shade that lowers surface temperatures by up to ten degrees. But urban trees are under pressure. Construction, drought, and limited soil space all shorten their lives. Some cities are now planting what they call \"tree corridors\" — continuous strips of greenery that connect parks and allow wildlife to move safely. The lesson is simple: a tree is not street decoration. It is infrastructure.",
    translation:
      "大家早上好。今天我想谈谈我们常常视为理所当然的东西：街道两旁的树木。一棵成熟的树每年可以吸收多达四十磅污染物。更重要的是，它提供的树荫能让地表温度降低多达十度。但城市树木正承受压力。施工、干旱和有限的土壤空间都会缩短它们的寿命。一些城市正在种植所谓的“树廊”——连接公园、让野生动物安全迁徙的连续绿带。道理很简单：树不是街道装饰，而是基础设施。",
    questions: [
      {
        id: "l1",
        prompt: "What is the main purpose of the talk?",
        options: [
          "To compare rural and urban environments.",
          "To stress the value of urban trees as infrastructure.",
          "To explain how to grow trees in dry climates.",
          "To criticise the design of modern parks."
        ],
        answer: 1,
        explanation: "讲座结尾直接点题：A tree is not street decoration. It is infrastructure. 前面列举的净化空气、降温、树廊都是论据。"
      },
      {
        id: "l2",
        prompt: "According to the speaker, what shortens the lives of urban trees?",
        options: [
          "A lack of public interest.",
          "Too much rainfall in summer.",
          "Construction and limited soil space.",
          "Competition from other plants."
        ],
        answer: 2,
        explanation: "原文明确列出：Construction, drought, and limited soil space all shorten their lives. 选项 C 是原文的同义复现。"
      },
      {
        id: "l3",
        prompt: "What are \"tree corridors\" designed to do?",
        options: [
          "Separate parks from residential areas.",
          "Provide wood for city construction.",
          "Connect green spaces and help wildlife move safely.",
          "Reduce the number of trees in city centres."
        ],
        answer: 2,
        explanation: "\"tree corridors\" 后的同位语给出定义：continuous strips of greenery that connect parks and allow wildlife to move safely."
      }
    ]
  };

  var reading = {
    code: "READING / 04",
    section: "CET-6 · Passage One",
    title: "Why We Should Learn to Be Bored",
    subtitle: "我们为什么需要学会无聊",
    readTime: 8,
    wordCount: 318,
    paragraphs: [
      "For most of human history, boredom was simply part of the weather of the mind. A long afternoon, a slow journey, a queue with nothing to read — these were ordinary conditions of being alive. Nobody expected every minute to be entertaining, and nobody treated emptiness as a problem that needed solving.",
      "The modern economy has declared war on that empty space. A phone buzzes in every pocket; a screen waits on every wall. We fill the smallest gaps with headlines, notifications and short videos, and we have come to regard the absence of stimulation as a failure of the day. Yet the very restlessness we are trying to escape may be doing something useful.",
      "Psychologists distinguish between two kinds of boredom. The first is passive: we feel stuck, helpless and unable to focus. The second is active: the mind is restless because it is searching for something worth doing. Active boredom is uncomfortable, but it is also generative. When the usual distractions are removed, the brain begins to wander, connecting ideas that had no obvious relationship before. Many writers and scientists describe their best insights arriving during a walk, a shower, or a long wait — never during a scroll.",
      "The answer is not to romanticise boredom or to ban every screen. It is to make a little room for it. Leave the phone in another room for twenty minutes. Take the route without a podcast. Sit with the unfinished thought instead of reaching for a new input. In a culture that treats attention as a resource to be harvested, choosing to be bored for a while is a quiet act of independence."
    ],
    questions: [
      {
        id: "r1",
        prompt: "What does the author suggest about boredom in paragraph 1?",
        options: [
          "It was invented by modern technology.",
          "It was once accepted as a normal part of life.",
          "It has always been considered a disease.",
          "It disappeared in the pre-industrial era."
        ],
        answer: 1,
        explanation: "第一段说 boredom was simply part of the weather of the mind，并强调没有人把空闲当成需要解决的问题，即过去被视为生活的常态。"
      },
      {
        id: "r2",
        prompt: "What does the phrase \"declared war on that empty space\" refer to?",
        options: [
          "The effort to make every idle moment stimulating.",
          "The campaign to build more public parks.",
          "The rejection of all forms of entertainment.",
          "The growing length of the working day."
        ],
        answer: 0,
        explanation: "第二段随后解释：We fill the smallest gaps with headlines, notifications and short videos，说明现代经济在努力填满每一个空闲瞬间。"
      },
      {
        id: "r3",
        prompt: "What is the author's attitude towards boredom?",
        options: [
          "It should be eliminated through technology.",
          "It is a sign of personal failure.",
          "It should be accepted as a useful mental state.",
          "It is only valuable for creative professionals."
        ],
        answer: 2,
        explanation: "作者区分了被动无聊与主动无聊，认为后者具有生成性，并在结尾建议 make a little room for it，态度是接纳并善用。"
      }
    ]
  };

  var writing = {
    code: "WRITING / 05",
    section: "CET-4 / CET-6 · Part I",
    title: "The Value of Lifelong Learning",
    titleCn: "终身学习的价值",
    prompt:
      "Directions: For this part, you are allowed 30 minutes to write an essay on the value of lifelong learning. You should write at least 150 words but no more than 200 words.",
    promptCn:
      "说明：本部分限时 30 分钟，请围绕“终身学习的价值”写一篇短文，词数 150–200 词。",
    minutes: 30,
    minWords: 150,
    maxWords: 200,
    outline: [
      { label: "开头", hint: "用时代变化切入，给出明确立场" },
      { label: "主体", hint: "两个理由，各配一个具体例证" },
      { label: "结尾", hint: "回扣主题，给出行动建议" }
    ],
    phrases: [
      "In an age when change is the only constant, ...",
      "It is widely acknowledged that ...",
      "A case in point is ...",
      "What matters most is not ... but ...",
      "From my perspective, ...",
      "Only by ... can we ..."
    ],
    checks: [
      "首段有清晰的立场句",
      "两个分论点都有例证支撑",
      "至少使用 3 个衔接词",
      "结尾回扣主题，没有引入新观点"
    ],
    sample:
      "In an age when technology reshapes entire industries overnight, the ability to keep learning has become a basic survival skill rather than a luxury. I firmly believe that lifelong learning is valuable both to individuals and to society. For one thing, it keeps us adaptable. A worker who learns to use new tools can move with the market instead of being left behind. A case in point is the growing demand for digital skills, which has allowed many people to change careers in midlife. For another, learning gives life a sense of direction. Whether it is a new language or a craft, the process reminds us that we are still growing. From my perspective, the goal is not to collect certificates but to remain curious. Only by treating learning as a habit can we face an uncertain future with confidence."
  };

  var weekly = [
    { label: "一", value: 42 },
    { label: "二", value: 28 },
    { label: "三", value: 55 },
    { label: "四", value: 36, today: true },
    { label: "五", value: 0, future: true },
    { label: "六", value: 0, future: true },
    { label: "日", value: 0, future: true }
  ];

  var moduleMeta = {
    vocabulary: { progress: 64, note: "待复习 18 词", meta: "1,248 / 1,960" },
    listening: { progress: 78, note: "正确率 78%", meta: "12 / 38 篇" },
    reading: { progress: 82, note: "正确率 82%", meta: "9 / 24 篇" },
    writing: { progress: 46, note: "本周 2 篇", meta: "6 篇草稿" }
  };

  window.CET_DATA = {
    exam: {
      at: "2026-12-19T09:00:00+08:00",
      dateLabel: "2026.12.19",
      weekday: "SATURDAY",
      time: "09:00",
      title: "2026 年 12 月 · 四六级考试"
    },
    nav: nav,
    vocabulary: vocabulary,
    listening: listening,
    reading: reading,
    writing: writing,
    weekly: weekly,
    moduleMeta: moduleMeta,
    reviewWords: [vocabulary[0], vocabulary[2], vocabulary[9]],
    quote: {
      text: "The secret of getting ahead is getting started.",
      cn: "领先的秘诀，是先开始。"
    }
  };
})(window);

export default window.CET_DATA;
