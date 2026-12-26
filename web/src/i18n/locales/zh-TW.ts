export const zhTW = {
  meta: {
    title: 'GPE Helper',
  },
  nav: {
    overview: '總覽',
    problems: '題目一覽',
    exams: '考試一覽',
    about: '作者的話',
    contribute: '貢獻',
    toggleThemeLight: '切換為淺色模式',
    toggleThemeDark: '切換為深色模式',
    switchLang: '切換語言 (Switch to English)',
    langLabel: 'EN',
    githubAria: '開啟 GPE Helper GitHub 專案',
    openMenuAria: '開啟導覽選單',
    closeMenuAria: '關閉導覽選單',
  },
  footer: {
    tagline: 'GPE Helper — GPE 歷史出題狀況資料與頻率分析',
    githubRepo: 'GitHub',
    license: 'License',
    backToTop: '回到頂部',
  },
  home: {
    badge: 'GPE 歷史出題狀況資料與頻率分析',
    title: 'GPE Helper',
    subtitle:
      '有策略地練習 GPE 程式檢定。彙整歷年正式考試出題紀錄、AC 率、OnSite 次數與離線題目快照，快速鎖定核心題型。',
    ctaProblems: '瀏覽題目一覽',
    ctaExams: '查看考試一覽',
    statsAria: '資料統計摘要',
    statProblemsTitle: '收錄題目數',
    statProblemsDesc: '收錄過往 GPE 歷屆題庫存檔與分類標籤',
    statExamsTitle: '歷史考試場次',
    statExamsDesc: '依場次檢視歷屆題目與 OnSite 通過率',
    statFavoritesTitle: '我的最愛題目',
    statFavoritesDesc: '儲存於瀏覽器 LocalStorage，純前端零帳號負擔',
    contributeBanner: '由於作者畢業多年已無法存取校內資料，歡迎 NYCU 在校同學協助補充最新考題或歷屆考試場次資料',
    contributeBannerCta: '前往貢獻指南',
    topPicksTitle: '最常考的幾題',
    topPicksMore: '查看完整題庫',
    topPicksMeta: '出現 {count} 次 · {rate}%',
  },
  problems: {
    title: '題目一覽',
    subtitle: '點擊欄位標題即可排序，點擊題目名稱可開啟離線題目快照。共 {count} 題。',
    searchPlaceholder: '搜尋題號、名稱或分類…',
    searchAria: '搜尋題目',
    clearSearchAria: '清除搜尋內容',
    onlyFavorites: '只看最愛',
    solvedProgress: '已完成 {solved}/{total} 題',
    filterRatingAria: '依推薦度篩選',
    filterAllRatings: '全部推薦度',
    filterSolvedAria: '依完成狀態篩選',
    filterSolvedAll: '全部狀態',
    filterSolvedUnsolved: '未做過',
    filterSolvedDone: '已做過',
    clearSolved: '清除已做 ({count})',
    confirmClearSolved: '確認清除？',
    cancelClear: '取消',
    resetFilters: '重設篩選',
    loadError: '資料載入失敗：{error}',
    loading: '載入題庫資料中…',
    empty: '沒有符合條件的題目',
    colSolved: '已做',
    colProblem: '題目',
    colRating: '推薦度',
    colAcceptRate: 'AC 率',
    colOnsite: 'OnSite',
    colAccess: 'Access',
    colAppearance: '出現次數',
    colLastAppearance: '最後出現',
    colFavorite: '最愛',
    ratingAria: '推薦度 {rating} 顆星',
    addFavoriteAria: '加入最愛 {name}',
    removeFavoriteAria: '從最愛移除 {name}',
    markSolvedAria: '標記「{name}」為已做過',
    unmarkSolvedAria: '取消標記「{name}」為已做過',
    filterTagAria: '依標籤「{tag}」篩選',
  },
  exams: {
    title: '考試一覽',
    subtitle: '依考試場次整理歷史出題清單（2018-01 ～ 2021-05），點擊題目名稱可檢視題目快照。',
    loadError: '資料載入失敗：{error}',
    loading: '載入考試資料中…',
    problemCount: '{count} 題',
    expandAll: '全部展開',
    collapseAll: '全部收合',
    colProblem: '題目',
    colAcceptRate: 'AC 率',
    colOnsite: 'OnSite',
    colAccess: 'Access',
  },
  snapshot: {
    closeAria: '關閉題目快照',
    loading: '載入題目快照中…',
    notFound: '找不到此題目的快照內容',
    loadFailed: '載入失敗',
    timeLimit: '時間限制：{limit}',
    originalLink: '原題連結',
    sampleInput: 'Sample Input',
    sampleOutput: 'Sample Output',
    copy: '複製',
    copied: '已複製',
    source: '來源',
    keyword: '關鍵字',
  },
  notFound: {
    title: '找不到此頁面',
    desc: '您造訪的路徑不存在或已被移除。',
    backHome: '回到首頁',
  },
  errors: {
    datasetLoad: '無法載入 GPE 資料集',
    unknown: '發生未知錯誤',
  },
  about: {
    title: '作者的話',
    subtitle: '關於這個小專案的由來，以及多年後決定翻新它的一些紀錄。',
    avatarAlt: 'GPE Helper 開心動圖',
    originalTitle: '當年的起心動念',
    originalBadge: 'Origin · 2020–2021',
    originalP1: '「不好好寫扣和練 GPE，在這邊寫奇怪的東西啊 = =」',
    originalP2:
      '總之是個小專案，當初為了有策略地準備考試，統計了學校舉辦的程式檢定考題型與出題頻率，另外也做了離線題目快照功能，方便校外連線練習。',
    originalP3:
      '資料來源皆來自於學校的 gpe3.acm-icpc.tw，題目分類來自於 ZeroJudge。那時候許願保佑自己 GPE 能過⋯⋯後來真的過惹 🥳',
    originalP4: '如果覺得這個專案很有趣，或有小小幫助到你，歡迎到 GitHub 給我個 ⭐ 支持！',
    originalScreenshotAlt: 'GPE Helper 2020–2021 年舊版網頁介面操作動圖',
    originalScreenshotCaption: '懷舊一下：當年手錄的初代介面操作畫面（2020–2021）',
    revampTitle: '多年後的改版紀錄',
    revampP1:
      '距離最初寫這個網站已經過了好長一段時間。當時的介面與技術都漸漸變得老舊，因此趁著這次機會把整個網站翻新了一遍(過往手刻的美好時代啊QQ)，也藉助 AI 的幫忙補強了一些新功能，讓整體使用起來更完整、順手。',
    revampP2:
      '雖然外觀與底層都換新了，但原本純前端的輕量定位、題目統計資料與大家的「我的最愛」紀錄都完整保留下來。另外因為畢業多年、學校也從 NCTU 變成 NYCU，目前已無法取得校內新題庫，所以也開了一個「貢獻」頁面，歡迎透過 PR 延續這個專案！',
    ctaProblems: '開始刷題去',
    ctaStar: '到 GitHub 給個 Star',
    ctaBlog: '看當年的開發心得',
  },
  contribute: {
    title: '幫忙更新題庫',
    subtitle: '如果你手邊有近幾年的 GPE 考題，歡迎一起把這份小工具補齊！',
    storyTitle: '為什麼資料停在 2021 年？',
    storyP1:
      '畢竟作者畢業好一陣子了，沒有校內網路和系統權限，沒辦法再像以前一樣抓到新的 GPE 題庫。',
    storyP2:
      '如果你剛好是在校生、或手邊還有這幾年的考題與通過率資料，歡迎到 GitHub 開個 PR 補進來。我會再找時間 review 並 merge，讓這份資料能繼續幫到後面的同學。',
    whatTitle: '可以幫忙補什麼？',
    whatExamsTitle: '新的考試與題目統計',
    whatExamsDesc: '補上 2021 年之後的考試日期、題目清單、AC 率跟 OnSite 次數。',
    whatSnapshotsTitle: '題目快照與圖片',
    whatSnapshotsDesc: '補齊缺掉的題目內容和圖片，跑一下解析腳本就能整理好格式。',
    stepsTitle: '怎麼幫忙（簡單 3 步）',
    step1Title: '1. Fork 專案',
    step1Desc: '到 GitHub 把 setsal/GPE-Helper Fork 一份，開個新分支。',
    step2Title: '2. 補上資料',
    step2Desc: '照著 CONTRIBUTING.md 的格式更新 exams.json / problems.json，有新快照就跑一下 parseSnapshots.py。',
    step3Title: '3. 送出 PR',
    step3Desc: '確認沒有夾帶到個人 Cookie 或帳號資訊後發起 PR，簡單寫一下補了哪幾場考試就好！',
    ctaGuide: '看 CONTRIBUTING.md',
    ctaPr: '去 GitHub 開 PR',
  },
} as const;

export interface TranslationSchema {
  meta: { title: string };
  nav: {
    overview: string;
    problems: string;
    exams: string;
    about: string;
    contribute: string;
    toggleThemeLight: string;
    toggleThemeDark: string;
    switchLang: string;
    langLabel: string;
    githubAria: string;
    openMenuAria: string;
    closeMenuAria: string;
  };
  footer: {
    tagline: string;
    githubRepo: string;
    license: string;
    backToTop: string;
  };
  home: {
    badge: string;
    title: string;
    subtitle: string;
    ctaProblems: string;
    ctaExams: string;
    statsAria: string;
    statProblemsTitle: string;
    statProblemsDesc: string;
    statExamsTitle: string;
    statExamsDesc: string;
    statFavoritesTitle: string;
    statFavoritesDesc: string;
    contributeBanner: string;
    contributeBannerCta: string;
    topPicksTitle: string;
    topPicksMore: string;
    topPicksMeta: string;
  };
  problems: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    onlyFavorites: string;
    solvedProgress: string;
    filterRatingAria: string;
    filterAllRatings: string;
    filterSolvedAria: string;
    filterSolvedAll: string;
    filterSolvedUnsolved: string;
    filterSolvedDone: string;
    clearSolved: string;
    confirmClearSolved: string;
    cancelClear: string;
    resetFilters: string;
    loadError: string;
    loading: string;
    empty: string;
    colSolved: string;
    colProblem: string;
    colRating: string;
    colAcceptRate: string;
    colOnsite: string;
    colAccess: string;
    colAppearance: string;
    colLastAppearance: string;
    colFavorite: string;
    ratingAria: string;
    addFavoriteAria: string;
    removeFavoriteAria: string;
    markSolvedAria: string;
    unmarkSolvedAria: string;
    filterTagAria: string;
  };
  exams: {
    title: string;
    subtitle: string;
    loadError: string;
    loading: string;
    problemCount: string;
    expandAll: string;
    collapseAll: string;
    colProblem: string;
    colAcceptRate: string;
    colOnsite: string;
    colAccess: string;
  };
  snapshot: {
    closeAria: string;
    loading: string;
    notFound: string;
    loadFailed: string;
    timeLimit: string;
    originalLink: string;
    sampleInput: string;
    sampleOutput: string;
    copy: string;
    copied: string;
    source: string;
    keyword: string;
  };
  notFound: {
    title: string;
    desc: string;
    backHome: string;
  };
  errors: {
    datasetLoad: string;
    unknown: string;
  };
  about: {
    title: string;
    subtitle: string;
    avatarAlt: string;
    originalTitle: string;
    originalBadge: string;
    originalP1: string;
    originalP2: string;
    originalP3: string;
    originalP4: string;
    originalScreenshotAlt: string;
    originalScreenshotCaption: string;
    revampTitle: string;
    revampP1: string;
    revampP2: string;
    ctaProblems: string;
    ctaStar: string;
    ctaBlog: string;
  };
  contribute: {
    title: string;
    subtitle: string;
    storyTitle: string;
    storyP1: string;
    storyP2: string;
    whatTitle: string;
    whatExamsTitle: string;
    whatExamsDesc: string;
    whatSnapshotsTitle: string;
    whatSnapshotsDesc: string;
    stepsTitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    ctaGuide: string;
    ctaPr: string;
  };
}
