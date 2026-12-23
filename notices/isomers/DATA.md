# 分子庫、資料與教學界線

資料版本 1.0，配合《同一個分子？》。網頁只在本機處理教材、計算和使用者操作。所有外部資料均為事先整理的靜態快照，不會在學生裝置上自動查詢。

## 對應課程

配合香港高中化學「碳化合物的化學」的模型探究，重點包括結構異構、順反異構及只有一個手性中心的對映異構。教師可參閱教育局[中文課程及評估指引](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/science-edu/Chem_C_and_A_Guide_updated_Chi_22082018.pdf#page=63)和[英文補充說明 Topic XI](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/science-edu/ref-and-resources/Supplementory_note_for_Chem_20180818_Eng.pdf#page=44)。長碳鏈、醚、R/S 標記、結構數目及物態的延伸練習由 DD365 自編，請按班情選用。

教學設計參照 [Royal Society of Chemistry 的異構教學討論](https://edu.rsc.org/cpd/teaching-isomerism-at-post-16/4020424.article)。名詞見 IUPAC Gold Book 的 [constitutional isomerism](https://goldbook.iupac.org/terms/view/C01285) 及 [enantiomer](https://old.goldbook.iupac.org/html/E/E02069.html)。碳鏈選取與位號比較參考 [OpenStax Organic Chemistry 3.4](https://openstax.org/books/organic-chemistry/pages/3-4-naming-alkanes)，支化、沸點及熔點討論見 [3.5](https://openstax.org/books/organic-chemistry/pages/3-5-properties-of-alkanes)。

## 甚麼算一款

每一組只計中性、開鏈、按正常價數構成的指定類別。官能基範圍是題目的一部分。其他具有相同分子式的類別、環狀分子、離子、自由基和同位素均不納入該組。立體構型和構象不另增收集數。

| 範圍 | 碳原子數依次為 | 各組的連接方式數 | 合計 |
| --- | --- | --- | ---: |
| 飽和烷烴 | 4、5、6、7、8 | 2、3、5、9、18 | 37 |
| 只有一個 C=C 的單烯烴 | 4、5 | 3、5 | 8 |
| 飽和一元醇和醚 | 2、3、4、5 | 2、3、7、14 | 26 |
| 飽和一元醛和酮 | 3、4、5 | 2、3、7 | 12 |
| 飽和一元羧酸和酯 | 2、3、4、5 | 2、3、6、13 | 24 |
| 一氯代烷 | 3、4、5 | 2、4、8 | 14 |
| 全部 21 組 | | | 121 |

`tools/compounds.txt` 逐款列出簡化分子線性輸入規範 SMILES、中文及英文名。手編名稱用於教學與搜尋，列出的英文名稱包括常用命名形式。編譯程式從單碳開始逐粒加碳，列舉最高度數為 4 的樹，再生成合規的雙鍵、氧官能基及一氯取代。以 RDKit 正規化後逐組對照手編資料。若多了一款、漏了一款、化合價不對或分子式不同，便停止編譯。

`src/graph.js` 把非氫原子視為帶元素標記的頂點，鍵級為邊的標記。逐個頂點作根，按子樹排序並取統一表示。這套方法只用於樹。末端改接及雙鍵移動後，按正常價數補氫，再核對是否仍屬該組。數字用來追蹤本次畫面，重排時可能改變。若有對稱位置，可以存在多個有效配對。提示使用廣度優先搜尋，從現有結構走到尚未收集的最近結構。

`src/chain.js` 只處理本庫 37 種開鏈烷烴。枚舉各對末端之間的連續路徑，最長路徑按實際經過的碳原子數計算，反向不另計。等長時再比較支鏈數及由兩端數所得的位號，以第一個不同位置分辨方向。此練習的字母標記隨畫法重排。其他官能基的命名需要額外規則，請勿直接套用。

## 三維模型及立體比較

- 使用 [RDKit](https://www.rdkit.org/docs/GettingStartedInPython.html) 2025.09.5 和 ETKDGv3，隨機種子 365018，單執行緒，每款最多 16 個初始構象。按 MMFF94 優化，從已收斂樣本取能量最低者，並以非氫原子的幾何中心為原點。座標取至 0.001 Å。
- 18 款結構分別提供一對 R/S 構型，另有兩款提供一對順反構型，共 141 個模型。對映體使用同一構象的鏡像，避免把構象差異混入比較。先對取整後的三維座標重新判讀立體化學，再核對 SMILES。二維楔形鍵根據 RDKit 輸出的方向繪製。遇到多個手性中心，只顯示一個代表模型，不提供全套立體構型。
- 模型從拍攝角度旋轉，並以相同尺度並排顯示。程式優先配對元素和鍵級相符的非氫原子，再以四元數求合適的旋轉，不容許鏡面反射。若兩幅圖只是不同視角，最後可以完全重合。M03C 另把丁烷中央單鍵扭動 120° 再復位。扭動期間沒有重新優化能量，動畫不對應真實時間。
- 色彩、半徑和角度用於辨認。比較結論按連接和指定構型判斷。兩個隨意的構象未能立即重疊，並不足以證明是不同化合物。XYZ 包含氫原子及 Å 座標，鍵級及立體說明請看一同匯出的 `index.tsv`。
- 一般建置直接讀取 `art/molecules.json`。如需重算請使用 Python 3.12，在獨立環境執行以下命令。數值優化在不同實作及處理器上可能有末位差異，需重新測試並檢查模型。

```sh
python3.12 -m venv .work/model
.work/model/bin/python -m pip install -r tools/requirements.txt
.work/model/bin/python tools/compile.py
.work/model/bin/python tools/substitution.py
npm run build
npm test
```

## 物態和數據

以 1 標準大氣壓下各純物質的熱力學穩定物態作課堂估計。互動範圍內有熔點的兩項是 [2,2-二甲基丙烷](https://webbook.nist.gov/cgi/cbook.cgi?ID=C463821&Mask=4)的 255 ± 3 K 和[乙酸](https://webbook.nist.gov/cgi/cbook.cgi?ID=C64197&Mask=4)的 289.6 ± 0.5 K。其餘樣本的熔點低於所屬滑桿的下限。沒有加熱、反應、壓力或混合物的動態計算。

正常沸點由美國 NIST Chemistry WebBook，SRD 69 的各物質相變頁逐項整理，欄位為 Tboil 和 Tfus。除甲氧基甲烷取 Grosse 1937 的單項值及該列所示不確定度外，採用頁內平均值。每行 CAS 連結直達相應物質。內置表位於 `src/thermal.js`。

系統以 K 為基準比較，再按攝氏溫度等於 K 減 273.15 顯示約數。相距小於或等於資料所列不確定度、或相距不超過 0.5°C 時，標示「近熔點」或「近沸點」。這個最小顯示區間是教學約定。圓點的數目、濃度、軌跡及顏色都是定性示意。用戶輸出的圖卡及工作紙只適用於標示的溫度及壓力。

| 物質 | NIST 物性頁 | 正常沸點 / K | 表列不確定度 / K | 正常沸點約 / °C |
| --- | --- | ---: | ---: | ---: |
| 丁烷 | [106-97-8](https://webbook.nist.gov/cgi/cbook.cgi?ID=C106978&Mask=4) | 273 | ±1 | -0.1 |
| 2-甲基丙烷 | [75-28-5](https://webbook.nist.gov/cgi/cbook.cgi?ID=C75285&Mask=4) | 262 | ±2 | -11.1 |
| 戊烷 | [109-66-0](https://webbook.nist.gov/cgi/cbook.cgi?ID=C109660&Mask=4) | 309.2 | ±0.2 | 36.1 |
| 2-甲基丁烷 | [78-78-4](https://webbook.nist.gov/cgi/cbook.cgi?ID=C78784&Mask=4) | 301.1 | ±0.2 | 28 |
| 2,2-二甲基丙烷 | [463-82-1](https://webbook.nist.gov/cgi/cbook.cgi?ID=C463821&Mask=4) | 282.6 | ±0.5 | 9.5 |
| 己烷 | [110-54-3](https://webbook.nist.gov/cgi/cbook.cgi?ID=C110543&Mask=4) | 341.9 | ±0.3 | 68.8 |
| 2-甲基戊烷 | [107-83-5](https://webbook.nist.gov/cgi/cbook.cgi?ID=C107835&Mask=4) | 334 | ±1 | 60.9 |
| 3-甲基戊烷 | [96-14-0](https://webbook.nist.gov/cgi/cbook.cgi?ID=C96140&Mask=4) | 336.4 | ±0.4 | 63.3 |
| 2,2-二甲基丁烷 | [75-83-2](https://webbook.nist.gov/cgi/cbook.cgi?ID=C75832&Mask=4) | 322.9 | ±0.1 | 49.8 |
| 2,3-二甲基丁烷 | [79-29-8](https://webbook.nist.gov/cgi/cbook.cgi?ID=C79298&Mask=4) | 331.2 | ±0.2 | 58.1 |
| 丁-1-烯 | [106-98-9](https://webbook.nist.gov/cgi/cbook.cgi?ID=C106989&Mask=4) | 266.8 | ±0.5 | -6.3 |
| 順式 · 丁-2-烯 | [590-18-1](https://webbook.nist.gov/cgi/cbook.cgi?ID=C590181&Mask=4) | 276.84 | ±0.08 | 3.7 |
| 反式 · 丁-2-烯 | [624-64-6](https://webbook.nist.gov/cgi/cbook.cgi?ID=C624646&Mask=4) | 274.2 | ±0.5 | 1.1 |
| 2-甲基丙烯 | [115-11-7](https://webbook.nist.gov/cgi/cbook.cgi?ID=C115117&Mask=4) | 266.7 | ±0.7 | -6.4 |
| 乙醇 | [64-17-5](https://webbook.nist.gov/cgi/cbook.cgi?ID=C64175&Mask=4) | 351.5 | ±0.2 | 78.4 |
| 甲氧基甲烷 | [115-10-6](https://webbook.nist.gov/cgi/cbook.cgi?ID=C115106&Mask=4) | 248.25 | ±1 | -24.9 |
| 丙醛 | [123-38-6](https://webbook.nist.gov/cgi/cbook.cgi?ID=C123386&Mask=4) | 322 | ±2 | 48.9 |
| 丙酮 | [67-64-1](https://webbook.nist.gov/cgi/cbook.cgi?ID=C67641&Mask=4) | 329.3 | ±0.3 | 56.2 |
| 丁醛 | [123-72-8](https://webbook.nist.gov/cgi/cbook.cgi?ID=C123728&Mask=4) | 348 | ±2 | 74.9 |
| 2-甲基丙醛 | [78-84-2](https://webbook.nist.gov/cgi/cbook.cgi?ID=C78842&Mask=4) | 336 | ±2 | 62.9 |
| 丁-2-酮 | [78-93-3](https://webbook.nist.gov/cgi/cbook.cgi?ID=C78933&Mask=4) | 353 | ±1 | 79.9 |
| 乙酸 | [64-19-7](https://webbook.nist.gov/cgi/cbook.cgi?ID=C64197&Mask=4) | 391.2 | ±0.6 | 118.1 |
| 甲酸甲酯 | [107-31-3](https://webbook.nist.gov/cgi/cbook.cgi?ID=C107313&Mask=4) | 305 | ±1 | 31.9 |
| 丙酸 | [79-09-4](https://webbook.nist.gov/cgi/cbook.cgi?ID=C79094&Mask=4) | 414 | ±1 | 140.9 |
| 乙酸甲酯 | [79-20-9](https://webbook.nist.gov/cgi/cbook.cgi?ID=C79209&Mask=4) | 330 | ±0.9 | 56.9 |
| 甲酸乙酯 | [109-94-4](https://webbook.nist.gov/cgi/cbook.cgi?ID=C109944&Mask=4) | 327 | ±1 | 53.9 |

## 2.0 版的三維量度和取代位置

- 量度採用資料庫內單一構象的座標，計算兩點間直線距離及以第二點為頂點的夾角。距離以 Å、角度以度表示。視角和畫面縮放不影響結果。單一構象的讀數不能當作實驗平均值。
- 選擇「找出相同位置」時，以元素、相連氫數和鍵級為條件，把起點固定後比較樹狀結構。只適用於這套開鏈模型。測試另行枚舉保留鍵級的原子對應。位置可互相對應不必然等同於立體化學或光譜上的等價。
- `tools/substitution.py` 從 `molecules.json` 讀取 37 個烷烴。每個有氫的碳只佔一個位置，每次替換一個連接的氫，重新作 MMFF94 優化及剛體配準。從收斂的候選中選能量最低者，保存碳的排列及代表座標。共 247 個位置，按不分立體的標準 SMILES 合併成 157 種連接。幾何資料另存於 `art/monochloro.json`。沒有計算反應速度、條件、產率、機率或異構體的比例。
- 參考[化學課程補充說明](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/science-edu/ref-and-resources/Supplementory_note_for_Chem_20180822_Chi.pdf#page=22)。課程以甲烷說明取代。較長碳鏈的比較屬本活動延伸，可參閱 [Roberts 與 Caserio 講解 2-甲基丁烷的例子](https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Basic_Principles_of_Organic_Chemistry_%28Roberts_and_Caserio%29/04%3A_Alkanes/4.06%3A_Practical_Halogenations_and_Problems_of_Selectivity)。

