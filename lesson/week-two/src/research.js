import { chemicalNote, studyCard } from '../../isomers/src/evidence.js'
export { studyCard }
export const research = {
  isomers: chemicalNote,
  type: {
    local:
      '視藝科的字體設計活動可要求學生設計一塊冰室招牌。店名須在遠處也能辨認，近看則要保留設計風格。學生輪流扮演設計師和路人，遇到誤讀時指出哪些筆畫連在一起。',
    heading: '為甚麼同一個「口」要從遠近兩處觀察？',
    key: '視覺辨識',
    gap: '把招牌掛高、縮小字形或加粗筆畫後，還能分辨「品」字內的三處空白嗎？只看放大的筆畫很難判斷。',
    method:
      'Liu、Yu 與 Zhang 讓 36 人在模擬文字裡尋字，同時改變字號、筆畫粗幼和字形複雜度。字號與複雜度會影響辨識，筆畫粗幼的影響也隨其他條件改變。研究沒有給所有招牌定出一個標準粗幼。',
    lab: '先選一個共用部件，只改它的寬度。用同一塊招牌比較近看、遠看，再到試字紙找出最先黏筆的字。把「口」固定，再改全套粗幼，分辨哪個改動造成差異。',
    check: '說出哪個字、哪一格留白和在哪個觀看尺寸出現問題。再交一個保留原意、但能改善辨識的修改。',
    boundary: '這是原創招牌和練習字形。透視和縮放只模擬觀看處境，不能換算成真實視力或認字成績。',
    links: [
      [
        '教育局 · 視覺藝術',
        '視覺藝術課程及評估指引中的字體設計教學例子',
        'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/arts-edu/curriculum-docs/VA_CA_Guide_c-100418.pdf#page=76',
      ],
      ['Liu、Yu、Zhang · 2016', '字號、筆畫粗幼與中文字形複雜度', 'https://doi.org/10.1002/hfm.20663'],
      [
        'M+ 博物館',
        '香港霓虹招牌的街道文化與保存',
        'https://www.mplus.org.hk/en/exhibitions/conserving-neon-culture/',
      ],
      [
        'Journal of Vision · 2014',
        '中文字形複雜度與可辨認的視野範圍',
        'https://pubmed.ncbi.nlm.nih.gov/24993020/',
      ],
    ],
  },
  sun: {
    local:
      '高小科學先看物件的影子，初中地理再加入方向和方位角。用黑板畫筆在俯視圖圈出預測，試完虛構操場，另在自己學校找一個固定位置記錄兩次影子。',
    heading: '地面視角、俯視圖和立體圖如何對應？',
    key: '空間推理',
    gap: '地圖畫到一塊影，但學生未必能夠指出遮住太陽的是哪棟樓。要解釋小息時站在哪裡，需要由自己的位置連到平面圖，再連到太陽方向。',
    method:
      '一項小學天文課堂個案追蹤學生在一天內多次描出影子，再把長度和方向轉成圖表。研究記錄教師如何帶領學生在現場、圖形和模型之間指出相同的關係。',
    lab: '固定地面標記，先預測哪座建築物會擋光。由立體切換到地面視角，看光線有沒有碰到牆。轉到俯視圖，重疊兩次小息的陰影，移動標記再驗證。換成 24 人，看看當天與全年是否適合同一種隊形。',
    check: '請學生在俯視圖指出一個位置，再用太陽方向、仰角或樓高解釋該處為何有遮蔭。換日期後請他們再作預測。',
    boundary:
      '日中天採用香港天文台 2027 年資料。校舍、地面視角和陰影為教學模型。只計三個主體建築，裝飾、樹木與籃球架不會改變答案。請勿直視太陽。',
    links: [
      [
        '教育局 · 科學教育',
        '「光與影子」探究建議與不同時間的實地觀察',
        'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/science-edu/SEKLACG_CHI_2017.pdf#page=69',
      ],
      [
        'Journal of Research in Science Teaching · 2024',
        '小學天文課怎樣引導學生把影子轉成圖像',
        'https://doi.org/10.1002/tea.21940',
      ],
      [
        '香港天文台 · 2027',
        '香港太陽周年路徑圖',
        'https://www.hko.gov.hk/tc/gts/astron2027/files/2027simp-paths-sun.pdf',
      ],
      [
        '香港天文台 · DATA.GOV.HK',
        '日出、日中天及日落時間原始資料',
        'https://data.gov.hk/tc-data/dataset/hk-hko-rss-times-of-sunrise-suntransit-sunset',
      ],
      [
        'NOAA · Solar calculations',
        '太陽位置和角度的計算原理',
        'https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF',
      ],
    ],
  },
  lens: {
    local:
      '中學物理課可先做這個短光軌挑戰，再到實驗室。請學生指着實物說出從哪裏量物距和像距，畫一條從電車燈片頂端經鏡片到光屏的光線。教育局網站的物理科簡報另有投影和放大率題例。',
    heading: '遮蓋一半鏡片後，還能看見完整的像嗎？',
    key: '成像概念',
    gap: '學生可以畫出兩條主光線，仍然以為光從透鏡上半部通過，就只負責像的上半部。調焦成功和理解光如何成像是兩個問題。',
    method:
      'Goldberg 與 McDermott 用實物、凸透鏡或凹面鏡和光屏，訪問學生如何解釋實像。他們請學生預測改動器材後會發生甚麼，其中一項是遮住部分透鏡。能畫光線圖的學生也會有成像誤解。',
    lab: '先把電車燈片清楚投在光屏上。保持物距、焦距與屏位不變，預測遮住鏡的上半部後，哪些色塊會留下。看亮度和輪廓，再追蹤同一物點發出的多束光。',
    check: '請學生分開描述像的位置、完整程度和亮度。把透鏡移近物件後，能否指出屏幕是否還在像面？',
    boundary: '採用近軸薄透鏡與有限孔徑取樣。顯示亮度是相對值。忽略繞射、像差、室內雜光和相機自動曝光。',
    links: [
      [
        '教育局網站 · 2021 物理科簡報',
        '透鏡投影、清晰實像和放大率的題例',
        'https://www.edb.gov.hk/attachment/en/curriculum-development/kla/science-edu/ref-and-resources/2021_Physics_Briefing_Sessions_PPT.pdf#page=12',
      ],
      ['Goldberg、McDermott · 1987', '凸透鏡或凹面鏡實像的學生理解研究', 'https://doi.org/10.1119/1.15254'],
      [
        'OpenStax · University Physics 3',
        '薄透鏡公式、放大率和實像',
        'https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses',
      ],
    ],
  },
  sing: {
    local:
      '音樂課可以先由全班聽示例，用手勢表示偏高或偏低，再分組重唱一節。只覆核一項音準表現。節奏、力度、音色和樂句處理仍須靠聆聽及教師回饋。',
    heading: '看過音準線，重唱時就一定準確嗎？',
    key: '聽覺回饋',
    gap: '一句唱完只知道走音，下一次很容易從頭到尾再唱。學生需要先聽出有差異的拍子，然後說得出要向上還是向下調。',
    method:
      'Berglin 等人比較成人的三種短期訓練，包括配合聲音的即時視覺回饋、只靠聽覺和對照活動。視聽組在該研究有較大進步。這並不能證明兒童用這個網頁或延後看音準線就會有同樣效果。',
    lab: '先在「先聽後判斷」隱藏音準線，聽四小節並指出偏差。揭曉後只重聽那一拍，交替播放標準音和試唱，利用疊音的強弱變化找出接近的音高。最後回到完整樂句比較，第二次換音或改用自己的樂句。',
    check:
      '在看線之前，學生能指出小節、拍子和應調整的方向嗎？如果聽不清，可先檢查起拍和音域。可用合成示例完成整個活動。',
    boundary:
      '只分析單人單旋律。人聲沒有分數，音高線受起點、噪音、顫音和八度影響。35 音分是重聽提示，並非合格標準。',
    links: [
      [
        '教育局 · 音樂科',
        '音樂科課程指引（2024）對視唱及演奏評估的建議',
        'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/arts-edu/curriculum-docs/mus_cg_c_2024.pdf#page=36',
      ],
      [
        'Berglin 等 · Psychology of Music',
        '成人音高訓練中視覺與聽覺回饋的比較',
        'https://doi.org/10.1177/03057356211026730',
      ],
      ['de Cheveigné、Kawahara · 2002', 'YIN 基頻估算方法', 'https://doi.org/10.1121/1.1458024'],
      ['UNSW · Music Acoustics', '十二平均律、音高與頻率', 'https://newt.phys.unsw.edu.au/jw/notes.html'],
    ],
  },
  vote: {
    local:
      '初中數學可用 20 張模擬票練習百分法。先請兩組分別寫下「佔所有票」和「佔延續票」的百分比，再說明哪個量等於 100%。班主任課可另討論平票安排。',
    heading: '判斷是否過半數前，應先計算哪些選票？',
    key: '比例與制度',
    gap: '學生會一路用投票總人數做分母。當某張票上的選擇全部被淘汰，票沒有消失，但它已經不能分給場上任何方案。',
    method:
      'Burnett 與 Kogan 檢視四場地方選舉超過六十萬張選票。四個個案中，最後勝方所得的票都少於最初投票總數的一半。這是特定案例，不能推論所有排序選舉都會出現同一結果。',
    lab: '先用最初的人數估算過半門檻，逐票追蹤一張有下一志願及一張用盡的票。在新一輪分別計算「勝方票 ÷ 所有投票」和「勝方票 ÷ 延續票」。最後保留每人的首選，在兩張圖中追查同一張票。',
    check:
      '學生能指着一張具體的票，解釋分母在哪一步改變嗎？設計另一個例子，讓同一疊票在兩個計法下得出相同勝方。',
    boundary:
      '課堂採單席逐輪淘汰，最低同票暫停。白票、無效和用盡分開處理。規則不代表香港實際選制。全員可查看每張排序，請勿用作保密投票。',
    links: [
      [
        '教育局 · 數學科',
        '初中數學課程中的百分法',
        'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/jsmc2017_tc.pdf#page=10',
      ],
      [
        'Burnett、Kogan · Electoral Studies 2015',
        '四場排序選舉中的選票用盡現象',
        'https://doi.org/10.1016/j.electstud.2014.11.006',
      ],
      [
        'NYC Votes',
        '逐輪點票的公開示例與說明',
        'https://www.nycvotes.org/how-to-vote/ranked-choice-voting/how-votes-are-counted/',
      ],
    ],
  },
  bird: {
    local:
      '高小編程課可先用這個固定環境學測試及除錯。完成後，讓學生把同一個衝突移到自己的積木程式，例如角色同時接到獎品和到達終點，寫下預期和實際結果。',
    heading: '第一條航線通過測試，程式就一定正確嗎？',
    key: '程式除錯',
    gap: '紙鳥到了終點，分數仍然不對。只看最後一格，很難分辨是哪一個條件、哪一行先後或哪一次改值造成錯誤。',
    method:
      'PRIMM 讓學生先預測，再執行、探究、修改，最後自行創作。Sentance、Waite 與 Kallia 在 13 所學校研究 493 名 11 至 14 歲學生，歷時 8 至 12 星期。這裡借用活動次序作一次短練習。',
    lab: '先寫下預測。試飛後重播航程，停在首個與任務要求不同的方格。逐行檢查，找出被略過的動作。只改一處，沿原來的航線再試一次。最後另設一條航線，測試修改後的規則是否仍然適用。',
    check:
      '請學生指出錯誤前的值、該步執行的規則及之後的值。若把分數固定為 10 也能通過第一關，可用哪條航線找出問題？',
    boundary:
      '三條航線只是測試示例。「驗證九格組合」按相同狀態合併計算，比較 3⁹ 組指令逐格的分數、收集的星星數目、行數、生命值、護盾與終止狀態。不同指令可走出相同路線，結果只適用於本關及指定的規則模型。',
    links: [
      [
        '教育局 · 小學編程',
        '小四學生用編程教材中的測試及除錯',
        'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/technology-edu/resources/InnovationAndTechnologyEducation/Student%20Version_Enriched%20Module%20on%20CE_P4_Booklet%201_chi.pdf#page=17',
      ],
      [
        'Sentance、Waite、Kallia · 2019',
        '學校課堂的 PRIMM 教學研究',
        'https://doi.org/10.1080/08993408.2019.1608781',
      ],
      [
        'Raspberry Pi Computing Education Research Centre',
        'PRIMM 五個步驟與課堂例子',
        'https://computingeducationresearch.org/projects/primm/',
      ],
    ],
  },
}
