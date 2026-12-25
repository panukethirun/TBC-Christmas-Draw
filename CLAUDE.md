# TBC Christmas Draw (แฮปปี้คริสต์มาส)

แอปจับรางวัลงานคริสต์มาสของคริสตจักร: React 19 + TypeScript + Vite ทำงานออฟไลน์ ไม่มีเซิร์ฟเวอร์หรือฐานข้อมูล
ใช้จริงบน Windows 10/11 ผ่าน Electron หรือ Microsoft Edge ส่วน Mac ใช้พัฒนาเท่านั้น

ไฟล์นี้คือแผนที่โค้ด วิธีใช้งานในวันงานและการ deploy อยู่ใน `README.md`

- ตอบผู้ใช้และเขียนข้อความ UI เป็นภาษาไทย ส่วน comment ในโค้ดและ commit message เป็นภาษาอังกฤษ

## คำสั่ง

```bash
npm run dev            # เว็บสำหรับพัฒนา (launch.json: dev = 5199, dev-2 = 5288)
npx tsc --noEmit -p .  # ตรวจ type
npm test               # Vitest ทั้งหมด (src/**/*.test.ts, .tsx)
npx vitest run src/domain.test.ts   # เฉพาะไฟล์
npm run build          # เว็บ → dist/
npm run test:e2e       # Playwright กับ dist/ ที่พอร์ต 4173 ต้อง build ก่อน
npm run desktop        # build → dist-desktop/ แล้วเปิด Electron
npm run test:desktop   # Playwright กับ Electron ต้อง build:desktop ก่อน
npm run dist:win:zip   # แพ็กเกจ Windows → release/
```

- ห้ามรันเทส Electron (`npm run test:desktop` หรือเปิดแอป Electron เพื่อเช็กเอง) ถ้าผู้ใช้ไม่ได้สั่ง
- ถ้าเครื่องโหลดหนัก Vitest อาจ timeout ที่ 5 วินาทีทั้งที่โค้ดไม่พัง ให้รันไฟล์นั้นซ้ำด้วย `--testTimeout=60000 --maxWorkers=2` ก่อนสรุป

## โครงสร้าง

```text
src/
  main.tsx, App.tsx        จุดเริ่ม และทุกหน้าของ Admin + Presentation + dialogs (ไฟล์ใหญ่ ค้นด้วยชื่อ function)
  domain.ts                กติกาทั้งหมด: DrawState, การสุ่ม, สิทธิ์, สี wristband, parseState, CSV (ฟังก์ชันล้วน ไม่มี UI)
  cardScenes.ts            เลือกภาพบนการ์ดผลตามฉากที่จับในรอบนั้น
  cardArt/                 ภาพบนการ์ดผล วาดด้วยโค้ด ฉากละคู่ (Members / Guests): toys.ts, desk.ts, night.ts รางวัลพิเศษอยู่ใน special.ts เครื่องมือวาดอยู่ใน kit.ts
  SpecialCard.tsx          กรอบการ์ดของรางวัลพิเศษ 1–3 ที่ล้นออกนอกการ์ด                + special-card.css
  store.ts                 LocalStorage + ซิงก์ระหว่างแท็บ + Web Locks (transact / useDrawState)
  styles.css               ธีมและ layout หลัก
  history.css              หน้าประวัติผู้ได้รับรางวัล (AwardHistory ใน App.tsx)
  PreviewFrame.tsx         Preview หน้าจับรางวัลของ Admin: หน้า Presentation จริงใน iframe ที่ย่อลง + preview-frame.css
  AnimationTrial.tsx       ปุ่ม "แอนิเมชัน": ติ๊กเลือกฉากที่ใช้จับจริง และกดชื่อเพื่อทดลองเล่นโดยไม่บันทึกผล
  StageBackdrop.tsx        ฉากหลังเวทีจับรางวัล: คืนดาว ดาวนำทาง เนินเขากับป่าสน กิ่งสนมุมขวา ต้นสนใหญ่สองมุมล่าง + stage-backdrop.css
  StarSky.tsx              ดาวและทางช้างเผือกของฉากหลังเวที วาดบน canvas ครั้งเดียวต่อขนาดจอ
  WaitingGate.tsx          หน้ารอก่อนจับรางวัลครั้งแรก: ทางเดินโคมไฟสู่ซุ้มสน กล่องของขวัญ และดาวนำทางเหนือซุ้ม กดจับแล้วกล้องเดินเข้าประตู แสงโอบเต็มจอ แล้วหดกลับเป็นดาวนำทางเผยเวทีปกติ ข้อความไทยใช้ฟอนต์ Itim + waiting-gate.css
  RoundLabel.tsx           ป้ายรอบ (Round 1 / Drawing…) มุมซ้ายล่างของเวที อยู่เหนือทุกชั้น  + round-label.css
  DrawScene.tsx            คลาสธีมของหน้าจับรางวัล                         + draw-scene.css
  CardSnow.tsx             หิมะ/น้ำแข็งบนการ์ดผลในธีมหิมะ 6 แบบ เวียนตามลำดับผู้ได้รับรางวัล ไม่ซ้ำกันในรอบเดียว ห้ามล้ำเข้ามาใกล้เลข + card-snow.css
  BrightnessControl.tsx    ปรับความสว่างจอ Presentation                   + brightness.css
  ThemeControl.tsx         ปุ่มเลือกธีมรวม กลางวัน / ยามค่ำ / หิมะ           + theme-control.css
  Music.tsx                เพลงพื้นหลัง Jingle Bell Rock
  Snowfall.tsx             หิมะตกในพื้นหลัง

  Performance.tsx          การแสดง 4 เพลง + หน้าพัก: ตาราง performances, เครื่องเล่น, ฉาก  + performance.css
  PerformanceFireworks.tsx พลุของเพลง Celebration
  Lyrics.tsx, lyrics/      เนื้อเพลง "I am a C" ตามเวลา                     + lyrics.css
  IAmACDecor.tsx, fallingNotes.ts   เปียโนและโน้ตที่ตกลงมาช่วง intro           + i-am-a-c.css

  Standby.tsx              หน้าพัก: จัดวางฉาก ท้องฟ้า และหิมะตก            + standby.css
  StandbyStable.tsx        คอกพระกุมาร พร้อมสัตว์ในคอก ไก่บนกำแพง และก้อนฟางข้างขวา + standby-stable.css
  StandbyArt.tsx           ของประดับที่ห้อย ต้นคริสต์มาส และกล่องของขวัญ
  StandbyPieces.tsx        ชิ้นส่วนที่ใช้ร่วมกัน (ห่วงแขวน หิมะเกาะ แสงแต่ละช่วงเวลา)
  StandbyHeading.tsx       ชื่อโบสถ์ คำอวยพร และวันที่

  drawShow/                แอนิเมชันจับรางวัล (ดูหัวข้อถัดไป)
  assets/                  เพลงและภาพ
desktop/                   Electron: main.cjs (หน้าต่าง, app://noel), preload.cjs (window.churchDesktop), assets.cjs
e2e/, e2e-desktop/         Playwright ของเว็บและ Electron
animation-list.html        รายการแอนิเมชันทั้งหมดให้ผู้ใช้เลือก เอา/ไม่เอา ใช้ภาพจาก animation-previews/
mockups/                   ต้นแบบเก่า ใช้ลองเล่นเท่านั้น แอปไม่ได้ใช้
dist/ dist-desktop/ release/ test-results*/   ไฟล์ที่สร้างขึ้น ไม่ต้องแก้
```

## การทำงานของข้อมูล

- `/` คือ Admin (หน้าย่อย `#draw`, `#participants`, `#history`) และ `/presentation` คือจอโปรเจกเตอร์ ใช้ `App.tsx` เดียวกัน แยกด้วย pathname
- Preview ในหน้าจับรางวัลของ Admin คือ `/presentation?preview` ใน iframe จัดหน้าตามขนาดหน้าต่าง Presentation ที่เปิดอยู่ (LocalStorage `noel-presentation-size` ค่าเริ่มต้น 1920×1080) แล้วย่อลง แก้ที่ Presentation ที่เดียว Preview ตามเอง ไม่ต้องเขียน CSS แยก ส่วนที่ต่างกันแยกด้วย `inPreviewFrame` (ไม่มีปุ่มเต็มจอ ข้อความแจ้ง ม่านหรี่แสง และไม่บันทึกผล) การทดลองส่งเข้า iframe และสถานะการแสดงส่งกลับด้วย `postMessage`
- ห้ามลดความละเอียดของ iframe (เช่น แก้ `devicePixelRatio`) เพื่อประหยัดแรงเครื่อง เคยทำแล้วแอนิเมชันใน Preview ไม่คม ผู้ใช้ไม่ยอมรับ
- สถานะทั้งหมดคือ `DrawState` ก้อนเดียวใน LocalStorage แก้ผ่าน `transact((s) => ...)` เท่านั้น อีกแท็บรับผ่าน storage event
- ผลสุ่มถูกบันทึกใน `pending` พร้อมหมายเลขแอนิเมชันก่อนเริ่มเล่น ทุกจอจึงเล่นแบบเดียวกัน แล้ว `finishDraw` ย้ายเข้า `awards` เมื่อถึง `revealAt`
- การจับครั้งแรก (จอยังเป็นหน้ารอ) มี `pending.startAt`: แอนิเมชันเริ่มหลังกล้องผ่านประตูและแสงหายหมด และ `revealAt` เลื่อนออกไปเท่ากัน (`withOpening`, `OPENING_MS` 2.8 วินาที ใน `useDrawShow.ts` ต้องตรงกับ `--opening` ใน `waiting-gate.css`) รอบถัดไปเริ่มทันทีเหมือนเดิม
- ปุ่ม **จับรางวัล** มุมขวาล่างของ Preview (`.preview-draw` แสดงเฉพาะตอนเปิดหน้าพักหรือการแสดง) พาทุกจอไปหน้ารอเสมอ แม้มีผลแล้ว ผ่าน `openGate` ซึ่งตั้ง `DrawState.atGate`: ผลรอบก่อนถูกซ่อนจากเวที รอบถัดไปเปิดผ่านประตูเหมือนครั้งแรก แล้ว `finishDraw` ล้างค่า ส่วนแท็บ **จับรางวัล** กลับไปที่ผลล่าสุดเหมือนเดิม
- กดปุ่มจับรางวัลซ้ำก่อนสีออก (หลัง `pending` ว่าง แต่ phase ยังไม่ถึง `done`) จะเรียก `skipShow` บันทึก `skippedShow` แล้วทุกจอข้ามไป `done` บนการ์ดใหม่ ไม่เริ่มสุ่มรอบใหม่
- รางวัลพิเศษ 1–3: `DrawState.special` คือหมายเลขรางวัลพิเศษ (0 = ไม่ใช่) เลือกจากปุ่มจำนวนรางวัลต่อรอบ จับ 1 เบอร์ บันทึก `Award.special` เป็นหมายเลขเดียวกัน (ข้อมูลเก่าที่เป็น `true` ถูกแปลงเป็น 1) ฉากมาจาก `specialScene()` ใน `engine.js` ตามลำดับใน `SPECIALS`: 1 `lumiGrand`, 2 `grandFireworks`, 3 `starWhale` ฉากพิเศษคือ `def(..., ms, true)` และไม่อยู่ในชุดสุ่มปกติ (`DRAWN`) ถ้าเพิ่มหรือลบ ให้แก้ `SPECIAL_PRIZES` ใน `domain.ts` ให้ตรงกัน
- ฉากที่ติ๊กออกเก็บเป็น id ใน `DrawState.scenesOff` แยก `single` / `group` ฉากใหม่จึงเริ่มแบบติ๊กไว้ ต้องเหลืออย่างน้อย 1 ฉากต่อชุด และ **เริ่มใหม่ทั้งหมด** ไม่ล้างค่านี้
- การฉลองผูกกับ canvas (`canvas.celebration` ใน `engine.js`) ไม่ใช่ตัวแปรในโมดูล เพื่อให้หยุดฉากค้างได้แม้ Vite โหลดโมดูลใหม่ระหว่างที่ฉากยังเล่นอยู่
- `color: "red" | "blue"` เป็นรหัสกลุ่ม (red = Members, blue = Guests) ไม่ใช่สีที่แสดง สีจริงมาจาก `bandColors` / `awardBand()`
- แถบรางวัลที่ประกาศแล้วบน Presentation แสดงเมื่อ `showAwards` เป็น true (ค่าเริ่มต้น false) เปิดจากสวิตช์ใน `RecentAwards` ของ Admin
- เพิ่ม field ใน `DrawState`: แก้ interface, `initialState` และใส่ค่าสำรองใน `parseState` เพื่อให้ข้อมูลเก่ายังเปิดได้
- เสียงเพลงการแสดงเล่นที่ Admin เท่านั้น และส่งระดับเสียงกับเวลาไป Presentation ผ่าน BroadcastChannel

## แอนิเมชันจับรางวัล (`src/drawShow/`)

ลำดับ phase: `wait` → `draw` (ฉาก) → `reveal` (เลขเปล่ามากลางจอ) → `color` (การ์ดสีกลุ่มก่อตัว) → `done` (ฉลอง)

| | รางวัลเดียว | กลุ่ม 2–5 รางวัล |
| --- | --- | --- |
| ทะเบียนฉาก `def(...)` | `engine.js` | `groupEngine.js` |
| ควบคุม phase | `useDrawShow.ts` | `useGroupShow.ts` |
| CSS | `drawShow.css` | `groupShow.css` |

- `sequence.ts` สุ่มลำดับแบบไม่ซ้ำจนครบทุกฉาก แยกรอบของเดี่ยวกับกลุ่ม
- `scenes/<id>.js` คือฉาก (`export scene`) และ `scenes/<id>Reveal.js` คือช่วงต่อจากฉาก: `carry`, `exit`, `color`, `cheer` สัญญาของแต่ละขั้นอยู่ต้นไฟล์ `scenes/revealKit.js`
- `scenes/reveals.js` เป็นทะเบียน reveal ฉากที่อยู่ในนั้นใช้ตอนจบ สี และการฉลองของตัวเองทั้งหมด
- ฉากที่ไม่มี reveal ใช้ตาราง `ENDING`, `EFFECT`, `CELEB` ใน `engine.js` แทน และไฟล์อยู่ที่ราก `drawShow/`:

| id เดี่ยว / กลุ่ม | ฉาก | ตอนจบ สี และฉลอง |
| --- | --- | --- |
| `spellring` | `lastLight.js` (ช่วงเปิด: สีของเวทีหายไป แล้วมืดจากขอบจอเข้ามาจนดำสนิทก่อนประกายไฟติด ใช้ทั้งเดี่ยวและกลุ่ม การ์ดผลรอบก่อนค้างอยู่แล้วดับไปด้วยกัน ฉากที่เปิดแบบนี้อยู่ใน `ON_LAST_ROUND` ของ `useDrawShow.ts`, `LastRound` ใน `App.tsx`), `sparkPortal.js` | `sparkCard.js` |
| `followspot` (เดี่ยวเท่านั้น) | `followSpot.js` | `spotCard.js` |
| `fireworks` | `fireworkNight.js` (หมู่บ้าน พลุ และจังหวะ), `fireworkDigits.js` (ตัวเลขที่ทำจากพลุ ไม่ใช้ฟอนต์: เส้นเลขใน `LINES` และ 7 แบบใน `KINDS` ชื่อตรงกับทรงพลุใน `SHELLS`) เลขลุกต่อบนการ์ดด้วย `carryFire` จนพลุสีของกลุ่มระเบิด | `fireworkCard.js` |
| `candles` | `candleHope.js` | `candleWax.js` |
| `stamp` | `stampDesk.js`, `stampTool.js` | `stampPress.js` |
| `sparkler` | `sparkWrite.js` | `sparkTrace.js` |
| `plane` | `paperFlight.js` (เครื่องบินโฉบเข้ามาจากนอกจอเอง ไม่มีคนหรือบ้านปล่อย ผู้ใช้สั่งเอาออก), `paperPlane.js` (การพับและคลี่) | `paperMail.js` |
| `lanterns` (กลุ่มเท่านั้น) | `lanternNight.js` (กล้อง โคม และจังหวะ), `lanternGirl.js` (หญิงสาวในเรือ แขนกับศีรษะเป็นข้อต่อ ขยับด้วย `lift` / `free`), `lanternShore.js` (ฟ้า เมือง ศาลา น้ำ ดอกไม้), `lanternNumber.js` (เลขลายมือบนโคม ฟอนต์ Dancing Script โค้งตามกระดาษ), `lanternKit.js` (เครื่องมือวาด) วาดด้วยเส้นเวกเตอร์ในโค้ดทั้งหมด ฉากรุ่นก่อนเก็บที่ `mockups/lantern-couple/` และ `mockups/princess/` | `lanternLight.js` |

- ฉากที่มี reveal แต่ไฟล์ฉากอยู่ที่ราก: `gift` / `gifts` = `giftPile.js`, `bauble` = `baubleBurst.js`, `darts` (กลุ่มเท่านั้น) = `dartSky.js` + `balloonArt.js` (ไม่มีคนปา ลูกดอกเล็งและพุ่งเอง ลูกโป่งเป็นสปริงใน `move()`: ยืด เอนตามลม ชนกัน หมุนลายรอบตัว)
- `tonkla` (เดี่ยวเท่านั้น): ตัวละครต้นกล้าของผู้ใช้ ภาพอยู่ใน `tonklaArt.js` (สร้างจากเวกเตอร์ใน `mockups/tonkla/` ไม่แก้ด้วยมือ) ข้อต่อ ท่าทาง สีเทียน และภาพวาดเล่นอยู่ใน `scenes/tonklaPuppet.js`
- ท่าเดินของต้นกล้าอยู่ใน `scenes/tonklaWalk.js` (`side`, `carry` เดินถือสีเทียน, `front`, `rear`) ท่าผูกกับระยะทางที่เดิน (`gone`) ไม่ใช่เวลา เท้าจึงไม่ไถล
- ท่าเขียน กระโดด หมุนตัว และเต้นอยู่ใน `scenes/tonklaMoves.js` เป็นภาพทั้งตัวเล่นต่อกัน มีแค่แขนที่กำสีเทียนตัดแยกไว้หมุนตามปลายสีเทียน จุดตัดอยู่ในตาราง `BODIES` และ `ARMS`
- ภาพท่าทางสร้างด้วยสคริปต์ ไม่แก้ด้วยมือ: `tonklaWalkArt.js` จาก `mockups/tonkla/walk/` และ `tonklaMovesArt.js` จาก `mockups/tonkla/moves/`
- `tonklaTeam` (กลุ่มเท่านั้น): ต้นกล้าแปรอักษร อยู่ใน `scenes/tonklaTeam.js` + `tonklaTeamReveal.js` อัฒจันทร์ไม้และที่ยืนสองปีกอยู่ใน `tonklaStand.js` (ผู้ใช้กำหนดให้เห็นชัดว่าทุกคนยืนบนอัฒจันทร์ ยกป้ายค้างเฉพาะบล็อกหมายเลข) ใช้ตัวต้นกล้าจากไฟล์เดียวกับ `tonkla`
- `lumiGrand` (รางวัลพิเศษ 1): เจ้าหญิงน้ำแข็ง Lumi ตามภาพของผู้ใช้ใน `mockups/lumi/` ยาว 10 วินาที ผู้ใช้อนุมัติแล้ว ไม่ต้องแก้ เปิดด้วยผลรอบก่อนที่ค่อยๆ กลายเป็นหิมะ Lumi ยืนกางแขนเปิดตัว แล้วเข้ากระบวนท่าทันที (ผู้ใช้สั่งตัดท่าหมุนตัวยกแขนเหนือหัวช่วงเปิดออก ห้ามนำกลับมา): ก้าวกวาดแขน รวมแสง แล้วกล้องซูมเข้าหาจนเห็นครึ่งตัวตอนยกแขนปล่อยลำแสง (`into`) พระราชวังจึงงอกขึ้น (ตั้งแต่ช็อตนี้ไปจนจบช่วงฉลองไม่มี Lumi เลย ผู้ใช้สั่งซ่อนเธอหลังเลขออก) จังหวะอยู่ต้นไฟล์ `scenes/lumiGrand.js` พระราชวังอยู่ใน `lumiPalace.js` ซึ่งใช้ปราสาทจาก `lumiCastle.js` ความอลังการรอบปราสาท (คลื่นผลึก ชิ้นน้ำแข็งบินมาต่อ วงเวทและรัศมีด้านหลัง ลำแสงจากยอดหอ ผลึกโคจร) อยู่ใน `lumiGlory.js` ใช้ทั้งในฉากและช่วงฉลอง ลำแสงใน `lumiFrost.js` ผลึกและเลขน้ำแข็งใน `lumiIce.js` ฉากหลังใน `lumiPlain.js` ส่วน `lumiGrandReveal.js` ใช้ `stays: true` ฉากจึงค้างอยู่รอบการ์ดจนกว่าจะจับรอบใหม่หรือออกจากหน้า
- ตัว Lumi เป็นภาพวาด 22 ท่า (2 ท่าแรกอยู่ก่อนเวลาของฉาก ไม่ได้ใช้แล้ว)ที่ดัดตามข้อต่อด้วย WebGL ทุกเฟรมใน `lumiSprite.js` ภาพ ข้อต่อ และเวลาอยู่ใน `assets/lumi/` สร้างด้วยสคริปต์ใน `mockups/lumi/motion/make/` ไม่แก้ด้วยมือ เวลาของท่าผูกกับเวลาของฉาก ถ้าเลื่อนจังหวะช็อตแรกต้องแก้ `L` ใน `frames.py` ให้ตรงกัน ภาพโหลดตั้งแต่เลือกรางวัลพิเศษ 1 (`prepareSpecial`) ถ้ายังโหลดไม่เสร็จฉากเล่นต่อโดยไม่รอ เครื่องที่ไม่มีการ์ดจอวาดด้วย canvas โดยท่าเปลี่ยนหยาบกว่า (ลองได้ด้วย `globalThis.lumiPlain = true` ก่อนฉากเริ่ม)
- `grandFireworks` (รางวัลพิเศษ 2): มหาพลุเหนือทะเลสาบ 11 วินาที จังหวะและมุมกล้อง (`WAY`) อยู่ต้นไฟล์ `scenes/grandFireworks.js` ดาวพลุทุกดวงเป็นตัวเลขหนึ่งแถวใน `grandFireworksShells.js` และเคลื่อนที่ตามสูตร ถ้าแก้ `place()` ต้องแก้ `at()` ใน shader ให้ตรงกัน `grandFireworksSky.js` วาดด้วย WebGL 2 (แสงบนควัน หิมะ และเงาในน้ำ) เครื่องที่ไม่มีการ์ดจอใช้ canvas ธรรมดาที่ดาวน้อยลงโดยอัตโนมัติ (ลองได้ด้วย `globalThis.grandFireworksPlain = true` ก่อนฉากเริ่ม) ภูเขา หมู่บ้าน และผู้คนอยู่ใน `grandFireworksLand.js` ใช้ `stays: true` เหมือน `lumiGrand`
- `starWhale` (รางวัลพิเศษ 3): วาฬแห่งดวงดาว 10 วินาที ผู้ใช้อนุมัติแล้ว ไม่ต้องแก้ จังหวะและมุมกล้อง (`WAY`, `SCOPE`) อยู่ต้นไฟล์ `scenes/starWhale.js` เปิดด้วยกล้องดูดาวบนเนินหิมะ แล้วซูมเข้าช่องมองจนวงกลมขยายเต็มจอ (`starWhaleScope.js` ท้องฟ้าในเลนส์คือภาพจริงของฉาก) จากนั้นทั้งฉากอยู่บนฟ้าเหนือทะเลเมฆ ผู้ใช้กำหนดให้เน้นอยู่บนฟ้า ไม่มีหมู่บ้าน ทุกอย่างอยู่ในพิกัดภาพ 1672 × 941 วาดด้วยเวกเตอร์ในโค้ด ตัววาฬ ปลา และสายละอองดาวอยู่ใน `starWhaleArt.js` (ลำตัววาดครั้งเดียวแล้วโค้งเป็นคลื่นทีละแถบ จึงห้ามหมุน canvas ขณะวาดวาฬ) เมฆสามชั้นที่ไหลผ่านอยู่ใน `starWhaleClouds.js` ท้องฟ้า ทางช้างเผือก และเนินที่เด็กๆ ยืนอยู่ใน `starWhaleLand.js` รวมเป็นภาพเดียวพร้อมกล้องใน `starWhaleShow.js` ละอองดาววาดด้วย WebGL ใน `starWhaleDust.js` เครื่องที่ไม่มีการ์ดจอวาดด้วย canvas และเม็ดน้อยลงเอง (ลองได้ด้วย `globalThis.starWhalePlain = true` ก่อนฉากเริ่ม) ภาพแนวทางอยู่ที่ `mockups/star-whale/` ใช้ `stays: true` เหมือน `lumiGrand`
- `blocks` ได้แรงบันดาลใจจาก Roblox (เดี่ยวเท่านั้น) ภาพวาดเองทั้งหมด ไม่ใช้โลโก้หรือตัวละครจากเกม
- กลุ่มที่มีไฟล์ฉากของตัวเอง: `scenes/polaroidGroup.js`, `baubleGroup.js` (ใช้ `baubleBurst.js` ร่วมกับฉากเดี่ยว) และ `starGroup.js` (ดาว 5 แบบไม่ซ้ำกันอยู่ใน `starKinds.js`: รูปทรง หาง และท่าบิน ทุกดวงและทุกเลขเป็นสีขาวเหมือนกันตามที่ผู้ใช้กำหนด เลขเป็นกลุ่มดาวใน `starDigits.js` วาดทับตำแหน่งตัวอักษรจริง และตามไปบนการ์ดจนจบขั้นสี ใช้ `drawStar` ของ `star.js` และ reveal เดียวกับฉากเดี่ยว)
- เครื่องมือร่วม: `paintKit.js` (วาดพื้นฐาน), `scenes/kit.js` (ไม้ ทองเหลือง เงา `play` `layer` `number`), `scenes/paperArt.js` (กระดาษ), `sharedArt.js` (ภาพโพลารอยด์)
- ไฟล์ `.js` ไม่ถูกตรวจ type ถ้าเปลี่ยน export ที่ไฟล์ `.ts` ใช้ ต้องแก้ `.d.ts` คู่กัน

### เพิ่มหรือลบฉากเดี่ยว

1. `scenes/<id>.js` และ `scenes/<id>Reveal.js`
2. ลงทะเบียน reveal ใน `scenes/reveals.js`
3. import และ `def("<id>", ชื่อ, คำอธิบาย, scene, ms?)` ใน `engine.js` (ใส่ `ms` เมื่อฉากต้องการเวลาของตัวเอง)
4. ถ้ามีคู่แบบกลุ่ม แก้ `groupEngine.js` ให้หน้าตาตรงกันในรอบเดียวกัน กลุ่มใช้ reveal เดียวกันได้ด้วย `own:<id>`
5. เพิ่มภาพบนการ์ดผลหนึ่งคู่ชื่อเดียวกับ id ใน `src/cardArt/` (`cardScenes.test.ts` ตรวจว่าครบทุกฉาก)
6. อัปเดต `animation-list.html` และภาพใน `animation-previews/` (`draw-<id>.jpg`, `cheer-<id>.jpg`)
7. ลองด้วยปุ่ม **แอนิเมชัน** ในหน้า Admin (กดชื่อฉาก)

ฉากต้องเรียก `c.final(...)` กับตัวที่แสดงเลขจริง เพื่อให้เลขต่อเนื่องไปยังการ์ดผล และต้องจบภายในเวลา `c.D`

### กติกาการออกแบบ (ผู้ใช้กำหนด)

- ห้ามภาพหรือคำแนวพนัน/คาสิโน (สล็อต วงล้อ ไพ่ "โชค" "ลุ้น") ให้ใช้ "ผู้ได้รับรางวัล"
- แสดงเลขก่อน แล้วจึงแสดงสีกลุ่ม ก่อนถึงขั้นสีห้ามมีอะไรใบ้กลุ่ม รวมถึงของประกอบฉากสีส้มหรือเหลืองสด (สีเริ่มต้นของ wristband)
- เลขในฉากและตอน reveal เป็นเลขเปล่า ไม่มีการ์ดหรือกรอบ
- แต่ละ phase ไม่เกินราว 2 วินาที ยกเว้นฉากที่กำหนดเวลาเอง และแบบกลุ่มที่ใช้เวลาตาม `drawDurationFor()` (แยกตามจำนวนรางวัล ค่าเริ่มต้น 2–5 รางวัล = 3.2–5 วินาที)
- หน้า Presentation ไม่มี Header และไม่มีกรอบ เวทีเต็มจอถึงขอบทุกด้าน เมื่อเปิดแถบรางวัล เวทีสั้นลงเพื่อไม่ให้แถบบังเลข แต่ฉากหลังยังยาวต่อไปหลังแถบ
- ฉากหลังเวที (`StageBackdrop.tsx`) ต้องเงียบกว่าตัวฉาก: กลางจอโล่ง ไม่มีพื้นหิมะขอบล่าง และจางลงเองตอนกำลังจับกับตอนมีการ์ดผล
- ใช้โทนที่เข้ากับเวทีสีเขียว: เขียวเข้ม ครีม ไม้เก่า ทองหม่น แดงไวน์
- ฉากที่ผู้ใช้สั่งเอาออกแล้ว ห้ามนำกลับมา: เลื่อนซานต้า เช็ดกระจก ย่างหมู ยิงลูกโป่ง จดหมายจากขั้วโลกเหนือ หน้าต่างน้ำแข็ง ถุงเท้าคริสต์มาส แต่งหน้าคุกกี้ไอซิ่ง สายพานติดฉลาก โรงงานของเล่นเอลฟ์ ป้ายสนามบิน โคมลอยแบบเดี่ยว (แบบกลุ่มยังอยู่) ปาลูกดอกแบบเดี่ยว (แบบกลุ่มยังอยู่) Lumi สร้างปราสาทแบบเดี่ยว (ฉบับรางวัลพิเศษยังอยู่) เปิดตัวแมว K-pop (รางวัลพิเศษ) กำแพงน้ำแข็ง (Free Fire) กล่องเสบียงร่มชูชีพ (PUBG) คริสตัลกับหอคอย (AOV) ขนมของทุกคน (ต้นกล้ารับถุงขนมจากคุณครู แบบกลุ่ม) นาฬิกากุ๊กกู (แบบกลุ่ม)

## จุดที่ต้องแก้พร้อมกัน

- **ธีมรวม:** `DrawState.theme` (`day`, `night`, `snow`) ค่าเดียวใช้ทั้งหน้าพักและหน้าจับรางวัล เลือกที่หัวการ์ดใน Admin (`ThemeControl.tsx`) ถ้าเพิ่มธีมให้แก้ `SCENE_THEMES` ใน `domain.ts`, `ThemeControl.tsx`, `Standby.tsx` + `standby.css`, `sceneClass` ใน `DrawScene.tsx` และ `tones` ใน `StageBackdrop.tsx` ข้อมูลเก่าที่บันทึกเป็น `standby: "stableSnow"` ฯลฯ ถูกแปลงใน `savedTheme`
- **เพิ่มเพลงการแสดง:** `PERFORMANCE_IDS` ใน `domain.ts` และ `performances` ใน `Performance.tsx`
- **ภาพบนการ์ดผล:** ลายตรงกับฉากที่จับ ฉากละคู่ (Members / Guests) อยู่ใน `src/cardArt/` คีย์คือ id ของฉาก (`gifts` แบบกลุ่มใช้ของ `gift`) บันทึกไว้ใน `Award.scene` ทุกจอจึงเห็นเหมือนกัน ข้อมูลเก่าที่เป็นตัวเลขหรือฉากที่ลบไปแล้วจะได้ภาพหนึ่งในชุดธรรมดาแบบคงที่ ภาพผูกกับกลุ่ม ไม่ใช่สี เป็นสีขาวล้วนไล่ความโปร่งใสให้เห็นสี wristband วางชิดริมการ์ด เล็กและจาง (ของแต่ละชิ้นผ่าน `quiet()` ทึบไม่เกินราว 66%) ไม่ให้แย่งความเด่นจากเลข (เลขอยู่ราว x 96–520, y 70–246 ของ 620×314) ชั้นสี `.cl` ใช้ `--card-scene` ตัวเดียวกับการ์ดจริง ภาพจึงไม่กระโดดตอนจบขั้นสี
- **การ์ดรางวัลพิเศษ:** `cardArt/special.ts` แต่ละใบมีภาพหน้าการ์ด และกรอบสองชั้น (หลังการ์ด / ทับขอบ) ที่ใช้สีของตัวเองได้: 1 ผลึกน้ำแข็ง 2 ขอบทองบางกับพลุดอกเล็กสองมุม (ผู้ใช้ขอให้น้อยๆ ไม่อลังการ และไม่ชอบแบบแฉกเส้นกับจุดไข่ปลา) 3 จันทร์เสี้ยว วงโคจร และลูกวาฬ กรอบไม่ใช้หิมะของ `CardSnow` และต้องอยู่เหนือ canvas ฉลอง (`.has-special`)
- **เปลี่ยนสี wristband:** `bandPalette` ใน `domain.ts` สีตัวเลขบนการ์ด (`CARD_INK`) ต้องตรงกับ `inkFor` ใน `engine.js`

## ข้อควรระวัง

- อาจมีหลายแชตแก้โฟลเดอร์นี้พร้อมกัน แก้เฉพาะส่วนของงาน และดู `git status` ก่อนย้อนหรือลบสิ่งที่ไม่ได้ทำเอง
- ถ้าปิด "Animation effects" ใน Windows แอปจะเห็นเป็น reduced motion และไม่เล่นฉากจับรางวัล
- ฟอนต์ เพลง และภาพต้องรวมอยู่ในแอป ห้ามโหลดจากอินเทอร์เน็ตตอนใช้งาน
