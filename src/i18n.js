// Complete Simplified Chinese (zh), Traditional Chinese (zh-hant), and Hong Kong Cantonese (yue) i18n
// Automatically syncs with yaoflow.com's `yf_lang` cookie, URL params, and browser locale

export const SUPPORTED_LANGS = ['zh', 'zh-hant', 'yue'];

export const I18N = {
  zh: {
    htmlLang: 'zh-CN',
    shortLabel: '简',
    nativeName: '简体中文',
    pageTitle: '流光星尘 · 3D 互动粒子圣诞树 | Merry Christmas',
    brandName: '流光星尘圣诞树',
    statsUnit: '粒子',
    defaultWishTitle: 'Merry Christmas',
    defaultWishSub: '愿万千流光星尘，为你点亮平安与喜乐',
    initialToast: '点漂浮礼盒拆惊喜 · 开画笔绘3D星光 · 快划夜空射流星',
    chargeLabel: '⚡蓄力',

    // Top & Desktop Controls
    soundBtn: '音效',
    playlistBtnCount: '6首',
    playlistHeader: '🎵 圣诞星光八音盒歌单（6 首多声部合成）',
    playingBadge: '🔊 播放中',
    pianoBtn: '星光琴键',
    pianoHint: '🎹 点击或滑过琴键（键盘 1-8 / A-K）发射星光音阶喷泉：',
    aiHandBtn: 'AI手势',
    shakeBtn: '摇一摇',
    wishBtn: '祝福',
    phoneShareBtn: '分享/扫码',
    restoreUiBtn: '👁️ 显示界面',

    // Mobile Ergonomic Bottom Bar & Drawer
    mobDraw: '画星光',
    mobClearDraw: '🧹 散做烟花',
    mobPiano: '弹琴键',
    mobMeteor: '流星雨',
    mobFinale: '大盛典',
    mobMore: '更多玩法',
    drawerTitle: '✨ 更多互动玩法与设置',
    drawerSectionTheme: '🎨 流光主题配色',
    drawerSectionMusic: '🎵 圣诞八音盒点歌台（点击切歌）',
    drawerSectionTools: '🕹️ 进阶互动与分享',
    drawerForceRepel: '✨ 指尖力场：拨动星尘',
    drawerForceAttract: '🧲 指尖力场：星引力聚拢',
    drawerShake: '📳 手机摇一摇落雪 & 陀螺仪',
    drawerAiHand: '🖐️ 前置镜头 AI 隔空手势',
    drawerCustomWish: '✍️ 定制专属圣诞祝福语',
    drawerShare: '📤 分享给好友 / 扫码玩',
    drawerImmersive: '👁️ 纯享沉浸观赏模式',

    // Shapes (6)
    shapes: ['🎄 圣树', '🌌 星璇', '❄️ 水晶球', '💖 星心', '🎁 礼盒', '🔔 金钟'],
    shapeFullNames: ['流光圣树', '璀璨星璇', '梦幻水晶球', '星光圣诞心', '璀璨圣诞礼盒', '祈愿黄金钟'],

    // Themes (4)
    themes: {
      emerald: '翡翠',
      aurora: '极光',
      crimson: '绯红',
      cyber: '霓虹'
    },
    themeFullNames: {
      emerald: '鎏金翡翠',
      aurora: '极光冰晶',
      crimson: '绯红星夜',
      cyber: '赛博霓虹'
    },

    // Desktop Dock Buttons
    drawBtn: '🪄 星光画笔',
    clearDrawBtn: '🧹 散星',
    brushRepelBtn: '✨ 拨星',
    brushAttractBtn: '🧲 聚星',
    meteorBtn: '🌠 流星雨',
    finaleBtn: '🎆 盛典',

    // Desktop Onboarding Strip
    guideHtml:
      '<span><b>🎁 点悬浮礼盒</b> 拆6种惊喜</span><span class="sep">·</span>' +
      '<span><b>🪄 右键/画笔</b> 空中绘3D星光</span><span class="sep">·</span>' +
      '<span><b>🌠 快划夜空</b> 射许愿流星</span><span class="sep">·</span>' +
      '<span><b>🌨️ 摇晃/摇手机</b> 抖落星雪</span><span class="sep">·</span>' +
      '<span><b>⚡ 长按</b> 超新星爆发</span>',

    // Track Subtitles
    trackSubs: {
      wish: '欢快八音盒 · 雪橇银铃',
      jingle: '轻快钟琴 · 律动雪橇铃',
      silent: '空灵水晶琴 · 温暖弦乐长音',
      carol: '史诗神秘律动 · 魔法星阵',
      deck: '欢庆双声部 · 璀璨华尔兹',
      starlight: '治愈梦幻琶音 · 沉浸观赏曲'
    },

    // Webcam AI Dock
    camInit: '正在初始化本地 AI 手势引擎...',
    camLoadingModel: '正在加载本地 AI 手势模型...',
    camReqPerm: '正在请求摄像头权限...',
    camReady: '🖐️ 请将手掌置于镜头前操控',
    camDenied: '无法启用摄像头：请检查浏览器权限',
    camWaiting: '🖐️ 等待检测手部...',
    camPinch: '🤏 隔空捏合 · 点亮星火！',
    camOpen: '✋ 五指张开 · 化作漫天星璇',
    camFist: '✊ 握拳聚拢 · 万星归位圣树',
    camMove: '👋 空中移手 · 旋转并拨动星尘',
    camLegend: ['👋 移手：旋转拨星', '🤏 捏合：拆盒/烟花', '✋ 张掌：化作星璇', '✊ 握拳：凝聚圣树'],

    // Wish Modal
    wishModalHeading: '✨ 定制专属圣诞祝福',
    wishTitleLabel: '主标题祝福语',
    wishTitlePlaceholder: '例如：Merry Christmas, 小满',
    wishSubLabel: '星尘寄语',
    wishSubPlaceholder: '例如：愿万千流光星尘，为你点亮新一年的温柔与浪漫',
    wishPresets: [
      { label: '🎄 经典平安夜', t: 'Merry Christmas', s: '愿万千流光星尘，为你点亮平安与喜乐' },
      { label: '🌟 温暖祈愿', t: '圣诞快乐 · 万事胜意', s: '星河长明，岁岁常欢愉，年年皆胜意' },
      { label: '💖 浪漫告白', t: 'For You · 专属星光', s: '把漫天飘雪与发光的圣诞树，一起送给你' }
    ],
    wishSaveBtn: '✨ 应用并绽放星光',

    // Share / QR Poster Modal & WeChat Guide
    qrModalHeading: '🎄 专属圣诞海报 · 分享好友',
    qrTip: '👆 微信内长按上方海报可直接「发送给朋友 / 保存图片」，也可复制链接或点右上角分享',
    posterScanHint: '微信 / 相机扫码',
    posterScanSub: '开启你的 3D 互动粒子圣诞树',
    copyLinkBtn: '📋 复制祝福口令',
    copiedBtnState: '✅ 已复制口令链接！',
    nativeShareBtn: '📤 发送给朋友',
    wechatShareBtn: '📤 微信分享给好友',
    shareDefaultText: '送你一棵可互动的 3D 流光星尘圣诞树 ✨',
    wxGuideTitle: '点右上角「···」即可分享',
    wxGuideDesc1: '选择「发送给朋友」或「分享到朋友圈」',
    wxGuideDesc2: '✅ 专属祝福口令与链接也已自动复制，可直接回聊天框粘贴发送！',
    wxGuideKnowBtn: '我知道了',

    // Toast Messages
    toasts: {
      langSwitched: '已切换为简体中文',
      pinchZoom: '双指缩放与环绕视角',
      dragRotate: '拖动旋转 · 星尘随指尖流转',
      zoomInner: '穿入圣诞树星核内部',
      zoomWheel: '无级缩放视角',
      charging: '星核蓄力中... 松手释放超新星爆发！',
      supernova: '超新星璀璨爆发 · 万千星尘重聚',
      doubleTapMorph: '✌️ 双击切换形态',
      shapeMorph: '形态变幻',
      topStar: '点亮伯利恒树顶辉星 · 黄金星瀑倾泻',
      touchTree: '触碰粒子树 · 流光涟漪与圣诞音符',
      skyFirework: '夜空绽放祈愿烟花 · 奏响八音盒',
      drawing: '正在空中绘制 3D 悬浮星光轨迹...',
      drawDone: '星光灯带已挂上圣诞树，随树体 3D 旋转',
      drawModeOn: '星光画笔已开启：手指拖动即可在空中画 3D 星光灯带！',
      drawModeOff: '已切回 3D 旋转视角模式',
      drawCleared: '手绘星光灯带已化作漫天烟花消散',
      forceRepel: '指尖力场已切换为「拨动星尘」',
      forceAttract: '指尖力场已切换为「星引力聚拢」',
      treeShake: '摇晃圣诞树 · 抖落漫天流光星雪！',
      phoneShake: '手机摇一摇 · 抖落漫天星雪与流星！',
      skyFlickMeteor: '夜空快划 · 发射许愿流星！',
      spaceMeteor: '召唤漫天许愿流星雨！',
      meteorBtn: '漫天许愿流星雨划过平安夜空！',
      finale: '平安夜盛大星瀑、极光螺旋与心形烟花庆典！',
      soundOn: '互动水晶音效已开启',
      soundOff: '全部音效已静音',
      bgmPlay: '正在演奏：',
      bgmPause: '已暂停背景八音盒',
      themeChanged: '切换流光配色 · ',
      pianoNote: '星光琴键 · ',
      sensorOn: '已开启摇一摇落雪与陀螺仪视差！快摇晃手机试试',
      sensorDenied: '未获动作与方向权限，可在浏览器设置中允许',
      aiHandOn: 'AI 隔空手势已就绪：移手旋转 · 捏合拆盲盒/放烟花',
      aiHandOff: '已关闭 AI 隔空手势',
      aiPinchFirework: 'AI 隔空捏合 · 绽放星尘烟花',
      aiOpenGalaxy: '✋ 隔空张掌 · 散作璀璨星璇',
      aiFistTree: '✊ 隔空握拳 · 凝聚流光圣树',
      wishSaved: '专属圣诞祝福已点亮',
      linkCopied: '圣诞树专属链接已复制，快发给朋友吧！',
      orbMeteor: '拆开星愿礼盒 · 召唤七星许愿流星雨！',
      orbHeart: '拆开星愿礼盒 · 绽放 3D 浪漫心形烟花！',
      orbRainbow: '拆开星愿礼盒 · 极光彩虹螺旋点亮全树！',
      orbBlizzard: '拆开星愿礼盒 · 召唤奇幻冰雪风暴旋涡！',
      orbSaturn: '拆开星愿礼盒 · 黄金星环围绕圣诞树绽放！'
    },

    fortunes: [
      '🎄 平安夜上上签：星河长明，所求皆如愿，所行化坦途 ✨',
      '🌟 冬日好运签：万千星尘落肩头，新岁喜乐无忧愁 💝',
      '❄️ 瑞雪丰年签：愿你今晚收获一场突如其来的浪漫与惊喜 🎁',
      '🔔 圣诞祈愿签：钟声敲响之时，一切美好正奔你而来 🦌',
      '💖 璀璨星光签：把所有的温柔与幸运，都装进你的圣诞袜里 ✨'
    ]
  },

  'zh-hant': {
    htmlLang: 'zh-Hant',
    shortLabel: '繁',
    nativeName: '繁體中文',
    pageTitle: '流光星塵 · 3D 互動粒子聖誕樹 | Merry Christmas',
    brandName: '流光星塵聖誕樹',
    statsUnit: '粒子',
    defaultWishTitle: 'Merry Christmas',
    defaultWishSub: '願萬千流光星塵，為你點亮平安與喜樂',
    initialToast: '點擊漂浮禮盒拆開驚喜 · 開啟畫筆繪3D星光 · 快劃夜空射流星',
    chargeLabel: '⚡蓄力',

    soundBtn: '音效',
    playlistBtnCount: '6首',
    playlistHeader: '🎵 聖誕星光音樂盒歌單（6 首多聲部合成）',
    playingBadge: '🔊 播放中',
    pianoBtn: '星光琴鍵',
    pianoHint: '🎹 點擊或滑過琴鍵（鍵盤 1-8 / A-K）發射星光音階噴泉：',
    aiHandBtn: 'AI手勢',
    shakeBtn: '搖一搖',
    wishBtn: '祝福',
    phoneShareBtn: '分享/掃碼',
    restoreUiBtn: '👁️ 顯示介面',

    mobDraw: '畫星光',
    mobClearDraw: '🧹 化作煙火',
    mobPiano: '彈琴鍵',
    mobMeteor: '流星雨',
    mobFinale: '大盛典',
    mobMore: '更多玩法',
    drawerTitle: '✨ 更多互動玩法與設定',
    drawerSectionTheme: '🎨 流光主題配色',
    drawerSectionMusic: '🎵 聖誕音樂盒點歌台（點擊切歌）',
    drawerSectionTools: '🕹️ 進階互動與分享',
    drawerForceRepel: '✨ 指尖力場：撥動星塵',
    drawerForceAttract: '🧲 指尖力場：星引力聚攏',
    drawerShake: '📳 手機搖一搖落雪 & 陀螺儀',
    drawerAiHand: '🖐️ 前置鏡頭 AI 隔空手勢',
    drawerCustomWish: '✍️ 訂製專屬聖誕祝福語',
    drawerShare: '📤 分享給好友 / 掃碼暢玩',
    drawerImmersive: '👁️ 純享沉浸觀賞模式',

    shapes: ['🎄 聖樹', '🌌 星璇', '❄️ 水晶球', '💖 星心', '🎁 禮盒', '🔔 金鐘'],
    shapeFullNames: ['流光聖樹', '璀璨星璇', '夢幻水晶球', '星光聖誕心', '璀璨聖誕禮盒', '祈願黃金鐘'],

    themes: {
      emerald: '翡翠',
      aurora: '極光',
      crimson: '緋紅',
      cyber: '霓虹'
    },
    themeFullNames: {
      emerald: '鎏金翡翠',
      aurora: '極光冰晶',
      crimson: '緋紅星夜',
      cyber: '賽博霓虹'
    },

    drawBtn: '🪄 星光畫筆',
    clearDrawBtn: '🧹 散星',
    brushRepelBtn: '✨ 撥星',
    brushAttractBtn: '🧲 聚星',
    meteorBtn: '🌠 流星雨',
    finaleBtn: '🎆 盛典',

    guideHtml:
      '<span><b>🎁 點漂浮禮盒</b> 拆6種驚喜</span><span class="sep">·</span>' +
      '<span><b>🪄 右鍵/畫筆</b> 空中繪3D星光</span><span class="sep">·</span>' +
      '<span><b>🌠 快劃夜空</b> 射許願流星</span><span class="sep">·</span>' +
      '<span><b>🌨️ 搖晃/搖手機</b> 抖落星雪</span><span class="sep">·</span>' +
      '<span><b>⚡ 長按</b> 超新星爆發</span>',

    trackSubs: {
      wish: '歡快音樂盒 · 雪橇銀鈴',
      jingle: '輕快鐘琴 · 律動雪橇鈴',
      silent: '空靈水晶琴 · 溫暖弦樂長音',
      carol: '史詩神秘律動 · 魔法星陣',
      deck: '歡慶雙聲部 · 璀璨華爾茲',
      starlight: '療癒夢幻琶音 · 沉浸觀賞曲'
    },

    camInit: '正在初始化本機 AI 手勢引擎...',
    camLoadingModel: '正在載入本機 AI 手勢模型...',
    camReqPerm: '正在請求相機權限...',
    camReady: '🖐️ 請將手掌置於鏡頭前操控',
    camDenied: '無法啟用相機：請檢查瀏覽器權限',
    camWaiting: '🖐️ 等待偵測手部...',
    camPinch: '🤏 隔空捏合 · 點亮星火！',
    camOpen: '✋ 五指張開 · 化作漫天星璇',
    camFist: '✊ 握拳聚攏 · 萬星歸位聖樹',
    camMove: '👋 空中移手 · 旋轉並撥動星塵',
    camLegend: ['👋 移手：旋轉撥星', '🤏 捏合：拆盒/煙火', '✋ 張掌：化作星璇', '✊ 握拳：凝聚聖樹'],

    wishModalHeading: '✨ 訂製專屬聖誕祝福',
    wishTitleLabel: '主標題祝福語',
    wishTitlePlaceholder: '例如：Merry Christmas, 小滿',
    wishSubLabel: '星塵寄語',
    wishSubPlaceholder: '例如：願萬千流光星塵，為你點亮新一年的溫柔與浪漫',
    wishPresets: [
      { label: '🎄 經典平安夜', t: 'Merry Christmas', s: '願萬千流光星塵，為你點亮平安與喜樂' },
      { label: '🌟 溫暖祈願', t: '聖誕快樂 · 萬事勝意', s: '星河長明，歲歲常歡愉，年年皆勝意' },
      { label: '💖 浪漫告白', t: 'For You · 專屬星光', s: '把漫天飄雪與發光的聖誕樹，一起送給你' }
    ],
    wishSaveBtn: '✨ 套用並綻放星光',

    qrModalHeading: '🎄 專屬聖誕海報 · 分享好友',
    qrTip: '👆 微信 / LINE 內長按上方海報可直接「傳送給朋友 / 儲存圖片」，亦可複製連結分享',
    posterScanHint: '手機掃碼開啟',
    posterScanSub: '點亮你的 3D 互動粒子聖誕樹',
    copyLinkBtn: '📋 複製祝福連結',
    copiedBtnState: '✅ 已複製祝福連結！',
    nativeShareBtn: '📤 傳送給朋友',
    wechatShareBtn: '📤 微信分享給好友',
    shareDefaultText: '送你一棵可互動的 3D 流光星塵聖誕樹 ✨',
    wxGuideTitle: '點擊右上角「···」即可分享',
    wxGuideDesc1: '選擇「傳送給朋友」或「分享到朋友圈」',
    wxGuideDesc2: '✅ 專屬祝福語與連結亦已自動複製，可直接貼上傳送！',
    wxGuideKnowBtn: '我知道了',

    toasts: {
      langSwitched: '已切換為繁體中文',
      pinchZoom: '雙指縮放與環繞視角',
      dragRotate: '拖曳旋轉 · 星塵隨指尖流轉',
      zoomInner: '穿入聖誕樹星核內部',
      zoomWheel: '無段縮放視角',
      charging: '星核蓄力中... 放手釋放超新星爆發！',
      supernova: '超新星璀璨爆發 · 萬千星塵重聚',
      doubleTapMorph: '✌️ 雙擊切換形態',
      shapeMorph: '形態變幻',
      topStar: '點亮伯利恆樹頂輝星 · 黃金星瀑傾瀉',
      touchTree: '觸碰粒子樹 · 流光漣漪與聖誕音符',
      skyFirework: '夜空綻放祈願煙火 · 奏響音樂盒',
      drawing: '正在空中繪製 3D 懸浮星光軌跡...',
      drawDone: '星光燈帶已掛上聖誕樹，隨樹體 3D 旋轉',
      drawModeOn: '星光畫筆已開啟：手指拖曳即可在空中畫 3D 星光燈帶！',
      drawModeOff: '已切回 3D 旋轉視角模式',
      drawCleared: '手繪星光燈帶已化作漫天煙火消散',
      forceRepel: '指尖力場已切換為「撥動星塵」',
      forceAttract: '指尖力場已切換為「星引力聚攏」',
      treeShake: '搖晃聖誕樹 · 抖落漫天流光星雪！',
      phoneShake: '手機搖一搖 · 抖落漫天星雪與流星！',
      skyFlickMeteor: '夜空快劃 · 發射許願流星！',
      spaceMeteor: '召喚漫天許願流星雨！',
      meteorBtn: '漫天許願流星雨劃過平安夜空！',
      finale: '平安夜盛大星瀑、極光螺旋與心形煙火慶典！',
      soundOn: '互動水晶音效已開啟',
      soundOff: '全部音效已靜音',
      bgmPlay: '正在演奏：',
      bgmPause: '已暫停背景音樂盒',
      themeChanged: '切換流光配色 · ',
      pianoNote: '星光琴鍵 · ',
      sensorOn: '已開啟搖一搖落雪與陀螺儀視差！快搖晃手機試試',
      sensorDenied: '未取得動作與方向權限，可於瀏覽器設定中允許',
      aiHandOn: 'AI 隔空手勢已就緒：移手旋轉 · 捏合拆盲盒/放煙火',
      aiHandOff: '已關閉 AI 隔空手勢',
      aiPinchFirework: 'AI 隔空捏合 · 綻放星塵煙火',
      aiOpenGalaxy: '✋ 隔空張掌 · 散作璀璨星璇',
      aiFistTree: '✊ 隔空握拳 · 凝聚流光聖樹',
      wishSaved: '專屬聖誕祝福已點亮',
      linkCopied: '聖誕樹專屬連結已複製，快傳給朋友吧！',
      orbMeteor: '拆開星願禮盒 · 召喚七星許願流星雨！',
      orbHeart: '拆開星願禮盒 · 綻放 3D 浪漫心形煙火！',
      orbRainbow: '拆開星願禮盒 · 極光彩虹螺旋點亮全樹！',
      orbBlizzard: '拆開星願禮盒 · 召喚奇幻冰雪風暴旋渦！',
      orbSaturn: '拆開星願禮盒 · 黃金星環圍繞聖誕樹綻放！'
    },

    fortunes: [
      '🎄 平安夜上上籤：星河長明，所求皆如願，所行化坦途 ✨',
      '🌟 冬日好運籤：萬千星塵落肩頭，新歲喜樂無憂愁 💝',
      '❄️ 瑞雪豐年籤：願你今晚收穫一場突如其來的浪漫與驚喜 🎁',
      '🔔 聖誕祈願籤：鐘聲敲響之時，一切美好正奔你而來 🦌',
      '💖 璀璨星光籤：把所有的溫柔與幸運，都裝進你的聖誕襪裡 ✨'
    ]
  },

  yue: {
    htmlLang: 'yue-Hant-HK',
    shortLabel: '粵',
    nativeName: '粵語',
    pageTitle: '流光星塵 · 3D 互動粒子聖誕樹 | 聖誕快樂',
    brandName: '流光星塵聖誕樹',
    statsUnit: '粒星塵',
    defaultWishTitle: 'Merry Christmas',
    defaultWishSub: '願萬千流光星塵，陪你過一個暖笠笠嘅平安夜',
    initialToast: '撳吓飄浮禮盒拆驚喜 · 開畫筆畫3D星光 · 喺夜空快掃射流星',
    chargeLabel: '⚡儲力',

    soundBtn: '音效',
    playlistBtnCount: '6首',
    playlistHeader: '🎵 聖誕星光八音盒歌單（6 首多聲部合成）',
    playingBadge: '🔊 播緊',
    pianoBtn: '星光琴鍵',
    pianoHint: '🎹 撳吓或掃過琴鍵（鍵盤 1-8 / A-K）射出星光音階噴泉：',
    aiHandBtn: '隔空手勢',
    shakeBtn: '搖機落雪',
    wishBtn: '寫祝福',
    phoneShareBtn: '分享/掃碼',
    restoreUiBtn: '👁️ 顯示掣',

    mobDraw: '畫星光',
    mobClearDraw: '🧹 變煙花散開',
    mobPiano: '彈琴鍵',
    mobMeteor: '流星雨',
    mobFinale: '大匯演',
    mobMore: '更多玩法',
    drawerTitle: '✨ 更多好玩互動同設定',
    drawerSectionTheme: '🎨 揀返隻靚色主題',
    drawerSectionMusic: '🎵 聖誕八音盒點唱機（撳一下即轉歌）',
    drawerSectionTools: '🕹️ 進階玩法同傳送祝福',
    drawerForceRepel: '✨ 指尖力場：撥開星塵',
    drawerForceAttract: '🧲 指尖力場：吸聚星塵',
    drawerShake: '📳 搖吓部機落雪 & 陀螺儀視差',
    drawerAiHand: '🖐️ 前鏡 AI 隔空手勢操控',
    drawerCustomWish: '✍️ 寫低專屬聖誕祝福語',
    drawerShare: '📤 Send 畀朋友 / 掃 QR Code 玩',
    drawerImmersive: '👁️ 收埋晒啲掣（純睇靚景）',

    shapes: ['🎄 聖誕樹', '🌌 星璇', '❄️ 水晶球', '💖 星心', '🎁 禮盒', '🔔 金鐘'],
    shapeFullNames: ['流光聖誕樹', '璀璨星璇', '夢幻水晶球', '星光聖誕心', '絲帶聖誕禮盒', '祈願黃金鐘'],

    themes: {
      emerald: '翡翠',
      aurora: '極光',
      crimson: '緋紅',
      cyber: '霓虹'
    },
    themeFullNames: {
      emerald: '鎏金翡翠',
      aurora: '極光冰晶',
      crimson: '緋紅星夜',
      cyber: '賽博霓虹'
    },

    drawBtn: '🪄 畫星光',
    clearDrawBtn: '🧹 散星',
    brushRepelBtn: '✨ 撥星',
    brushAttractBtn: '🧲 吸星',
    meteorBtn: '🌠 流星雨',
    finaleBtn: '🎆 匯演',

    guideHtml:
      '<span><b>🎁 撳飄浮禮盒</b> 拆6種驚喜</span><span class="sep">·</span>' +
      '<span><b>🪄 右鍵/畫筆</b> 空中畫3D星光</span><span class="sep">·</span>' +
      '<span><b>🌠 快掃夜空</b> 射許願流星</span><span class="sep">·</span>' +
      '<span><b>🌨️ 搖吓部機</b> 震落星雪</span><span class="sep">·</span>' +
      '<span><b>⚡ 長撳</b> 超新星大爆發</span>',

    trackSubs: {
      wish: '歡樂八音盒 · 雪橇銀鈴',
      jingle: '輕快鐘琴 · 叮噹雪橇鈴',
      silent: '空靈水晶琴 · 暖笠笠弦樂',
      carol: '奇幻神秘節奏 · 魔法星陣',
      deck: '熱鬧雙聲部 · 璀璨華爾茲',
      starlight: '治癒夢幻琶音 · 靜靜睇星一流'
    },

    camInit: '開緊本機 AI 手勢引擎...',
    camLoadingModel: 'Load 緊本機 AI 手勢模型...',
    camReqPerm: '攞緊鏡頭權限...',
    camReady: '🖐️ 擺隻手喺鏡頭前面就可以隔空玩',
    camDenied: '開唔到鏡頭：唔該Check吓瀏覽器權限',
    camWaiting: '🖐️ 等緊認出隻手...',
    camPinch: '🤏 隔空捏指 · 爆出星火！',
    camOpen: '✋ 攤開五指 · 散開變漫天星璇',
    camFist: '✊ 握實拳頭 · 萬粒星塵聚返做聖誕樹',
    camMove: '👋 隔空郁手 · 轉動聖誕樹同撥開星塵',
    camLegend: ['👋 郁手：轉樹撥星', '🤏 捏指：拆盒/煙花', '✋ 攤掌：變做星璇', '✊ 握拳：聚返聖誕樹'],

    wishModalHeading: '✨ 寫低你嘅專屬聖誕祝福',
    wishTitleLabel: '主標題祝福語',
    wishTitlePlaceholder: '例如：聖誕快樂，阿晴',
    wishSubLabel: '星塵心意字句',
    wishSubPlaceholder: '例如：願萬千流光星塵，陪你過一個暖笠笠嘅平安夜',
    wishPresets: [
      { label: '🎄 經典平安夜', t: 'Merry Christmas', s: '願萬千流光星塵，陪你過一個暖笠笠嘅平安夜' },
      { label: '🌟 港式好意頭', t: '聖誕快樂 · 心想事成', s: '星河長明，祝你新一年順風順水、日日開心' },
      { label: '💖 浪漫表白', t: '畀你嘅專屬星光', s: '將漫天飄雪同發光嘅聖誕樹，一齊送晒畀你' }
    ],
    wishSaveBtn: '✨ 即刻套用兼放星光',

    qrModalHeading: '🎄 專屬聖誕海報 · Send 畀朋友',
    qrTip: '👆 喺微信 / WhatsApp 長撳上面張海報，就可以直接「Send 畀朋友 / Save 相」，亦可以複製條 Link',
    posterScanHint: '掃 QR Code 即玩',
    posterScanSub: '點亮你嘅 3D 互動星塵聖誕樹',
    copyLinkBtn: '📋 複製祝福 Link',
    copiedBtnState: '✅ 複製咗條 Link 啦！',
    nativeShareBtn: '📤 Send 畀朋友',
    wechatShareBtn: '📤 微信 Share 畀朋友',
    shareDefaultText: '送棵識發光兼可以篤住玩嘅 3D 星塵聖誕樹畀你 ✨',
    wxGuideTitle: '撳右上角「···」就可以 Share',
    wxGuideDesc1: '揀「發送給朋友」或者「分享到朋友圈」',
    wxGuideDesc2: '✅ 專屬祝福字句同條 Link 亦幫你自動複製咗，可以直接 Paste Send 畀人！',
    wxGuideKnowBtn: '收到晒',

    toasts: {
      langSwitched: '已轉做地道粵語介面 ✨',
      pinchZoom: '兩指放大縮小兼環繞睇樹',
      dragRotate: '拖住轉動視角 · 星塵跟住指尖走',
      zoomInner: '穿咗入去聖誕樹星核入面！',
      zoomWheel: '自由拉近拉遠視角',
      charging: '星核儲緊力... 放手即刻爆出超新星！',
      supernova: '超新星璀璨大爆發 · 萬千星塵重新歸位',
      doubleTapMorph: '✌️ 連撳兩下變身',
      shapeMorph: '變身做',
      topStar: '點亮樹頂伯利恆之星 · 黃金星瀑傾瀉而下',
      touchTree: '掂到聖誕樹 · 散發流光漣漪同聖誕音符',
      skyFirework: '夜空爆出祈願煙花 · 叮噹奏響八音盒',
      drawing: '喺半空畫緊 3D 懸浮星光燈帶...',
      drawDone: '星光燈帶掛咗上樹，跟住聖誕樹一齊 3D 轉動！',
      drawModeOn: '開咗星光畫筆：用手指喺畫面拖動就畫到 3D 旋轉燈帶！',
      drawModeOff: '返咗去 3D 轉動視角模式',
      drawCleared: '手畫嘅星光燈帶變晒做漫天煙花散開咗',
      forceRepel: '指尖力場轉咗做「撥開星塵」',
      forceAttract: '指尖力場轉咗做「吸聚星塵」',
      treeShake: '搖郁聖誕樹 · 震落漫天流光星雪！',
      phoneShake: '搖吓部手機 · 震落漫天星雪同許願流星！',
      skyFlickMeteor: '夜空快掃 · 射出一粒許願流星！',
      spaceMeteor: '召喚漫天許願流星雨！',
      meteorBtn: '漫天許願流星雨劃過平安夜空！',
      finale: '平安夜盛大星瀑、極光螺旋同心形煙花大匯演！',
      soundOn: '開咗互動水晶音效',
      soundOff: '靜音咗全部音效',
      bgmPlay: '播緊：',
      bgmPause: '暫停咗背景八音盒',
      themeChanged: '轉咗流光配色 · ',
      pianoNote: '星光琴鍵 · ',
      sensorOn: '開咗搖機落雪同陀螺儀視差！快啲搖吓部電話試吓啦',
      sensorDenied: '攞唔到動作感應權限，可以喺瀏覽器設定度開返',
      aiHandOn: 'AI 隔空手勢 Ready：郁手轉樹 · 捏指拆禮盒/放煙花',
      aiHandOff: '熄咗 AI 隔空手勢',
      aiPinchFirework: 'AI 隔空捏指 · 爆出星塵煙花',
      aiOpenGalaxy: '✋ 隔空攤開手掌 · 散做璀璨星璇',
      aiFistTree: '✊ 隔空握拳 · 聚返做流光聖誕樹',
      wishSaved: '你嘅專屬聖誕祝福點亮咗啦！',
      linkCopied: '複製咗條專屬 Link，快啲 Send 畀朋友啦！',
      orbMeteor: '拆開星願禮盒 · 召喚七星許願流星雨！',
      orbHeart: '拆開星願禮盒 · 爆出 3D 浪漫心形煙花！',
      orbRainbow: '拆開星願禮盒 · 極光彩虹螺旋照亮成棵樹！',
      orbBlizzard: '拆開星願禮盒 · 捲起奇幻冰雪風暴旋渦！',
      orbSaturn: '拆開星願禮盒 · 黃金土星星環圍住聖誕樹閃耀！'
    },

    fortunes: [
      '🎄 平安夜上上籤：星河長明，想點就點，新一年順風順水 ✨',
      '🌟 冬日好運籤：萬千星塵落肩頭，煩惱清零，日日笑口常開 💝',
      '❄️ 瑞雪迎春籤：今晚必有好事發生，浪漫同驚喜一齊搵上門 🎁',
      '🔔 聖誕祈願籤：鐘聲一響，好運同桃花齊齊向你飛奔而來 🦌',
      '💖 璀璨星光籤：將所有溫柔同好運，統統塞滿你隻聖誕襪 ✨'
    ]
  }
};

export function mapCountryToLang(countryCode) {
  const cc = (countryCode || '').trim().toUpperCase();
  if (cc === 'HK' || cc === 'MO') return 'yue';
  if (cc === 'TW') return 'zh-hant';
  if (cc === 'CN' || cc === 'SG' || cc === 'MY') return 'zh';
  return null;
}

export function detectInitialLang() {
  if (typeof window === 'undefined') return 'zh';

  // 1. Optional URL query override (?lang=yue | zh-hant | zh) for testing/preview
  const params = new URLSearchParams(window.location.search);
  const qLang = (params.get('lang') || '').toLowerCase();
  if (SUPPORTED_LANGS.includes(qLang)) return qLang;

  // 2. Primary Source: Visitor IP Geolocation injected synchronously by Nginx (/xmas/geo.js)
  const geoCountry = window.__XMAS_GEO__?.country || '';
  const ipLang = mapCountryToLang(geoCountry);
  if (ipLang) return ipLang;

  // 3. Fallback when IP country is non-Chinese region (e.g. US/JP/EU) or localhost: check timezone & browser locale
  try {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();
    if (tz.includes('hong_kong') || tz.includes('macau')) return 'yue';
    if (tz.includes('taipei')) return 'zh-hant';
  } catch (_) {
    // Ignore Intl error
  }

  const navLangs = (navigator.languages || [navigator.language || 'zh']).map((s) =>
    (s || '').toLowerCase()
  );
  for (const nl of navLangs) {
    if (nl.startsWith('yue') || nl === 'zh-hk' || nl === 'zh-mo') return 'yue';
    if (nl === 'zh-tw' || nl.includes('hant')) return 'zh-hant';
    if (nl.startsWith('zh')) return 'zh';
  }
  return 'zh';
}

// Secondary async verification via Cloudflare's built-in /cdn-cgi/trace if synchronous geo was empty
export async function resolveIpLangFallback() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  if (SUPPORTED_LANGS.includes((params.get('lang') || '').toLowerCase())) return null;
  if (mapCountryToLang(window.__XMAS_GEO__?.country)) return null;

  try {
    const resp = await fetch('/cdn-cgi/trace', { cache: 'no-store' });
    if (!resp.ok) return null;
    const txt = await resp.text();
    const m = txt.match(/^loc=([A-Z]{2})/m);
    if (m && m[1]) {
      return mapCountryToLang(m[1]);
    }
  } catch (_) {
    // Ignore on localhost
  }
  return null;
}
