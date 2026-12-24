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

- ถ้าเครื่องโหลดหนัก Vitest อาจ timeout ที่ 5 วินาทีทั้งที่โค้ดไม่พัง ให้รันไฟล์นั้นซ้ำด้วย `--testTimeout=60000 --maxWorkers=2` ก่อนสรุป

## โครงสร้าง

```text
src/
  main.tsx, App.tsx        จุดเริ่ม และทุกหน้าของ Admin + Presentation + dialogs (ไฟล์ใหญ่ ค้นด้วยชื่อ function)
  domain.ts                กติกาทั้งหมด: DrawState, การสุ่ม, สิทธิ์, สี wristband, parseState, CSV (ฟังก์ชันล้วน ไม่มี UI)
  store.ts                 LocalStorage + ซิงก์ระหว่างแท็บ + Web Locks (transact / useDrawState)
  styles.css               ธีมและ layout หลัก
  history.css              หน้าประวัติผู้ได้รับรางวัล (AwardHistory ใน App.tsx)
  AnimationTrial.tsx       ปุ่ม "ทดลอง": เล่นแอนิเมชันโดยไม่บันทึกผล
  DrawScene.tsx            พื้นหลังหน้าจับรางวัล (กลางคืน, หิมะบนการ์ด)      + draw-scene.css
  BrightnessControl.tsx    ปรับความสว่างจอ Presentation                   + brightness.css
  Music.tsx                เพลงพื้นหลัง Jingle Bell Rock
  Snowfall.tsx             หิมะตกในพื้นหลัง

  Performance.tsx          การแสดง 4 เพลง + หน้าพัก: ตาราง performances, เครื่องเล่น, ฉาก  + performance.css
  PerformanceFireworks.tsx พลุของเพลง Celebration
  Lyrics.tsx, lyrics/      เนื้อเพลง "I am a C" ตามเวลา                     + lyrics.css
  IAmACDecor.tsx, fallingNotes.ts   เปียโนและโน้ตที่ตกลงมาช่วง intro           + i-am-a-c.css

  Standby.tsx              หน้าพัก: เลือกฉาก และภาพชุดแรก (stable*)          + standby.css
  StandbyManger.tsx        ภาพชุด manger*                                + standby-manger.css
  StandbyRedrawn.tsx       ภาพชุด redrawn*                               + standby-redrawn.css
  StandbyPieces.tsx        ชิ้นส่วนที่ใช้ร่วมกัน (ระฆัง ดาว โคม หิมะเกาะ)
  StandbyVariants.tsx      ชื่อและคำอธิบายของแต่ละแบบ
  StandbyCollections.tsx   แถบเลือกภาพใน Admin                           + standby-collections.css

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
- สถานะทั้งหมดคือ `DrawState` ก้อนเดียวใน LocalStorage แก้ผ่าน `transact((s) => ...)` เท่านั้น อีกแท็บรับผ่าน storage event
- ผลสุ่มถูกบันทึกใน `pending` พร้อมหมายเลขแอนิเมชันก่อนเริ่มเล่น ทุกจอจึงเล่นแบบเดียวกัน แล้ว `finishDraw` ย้ายเข้า `awards` เมื่อถึง `revealAt`
- `color: "red" | "blue"` เป็นรหัสกลุ่ม (red = Members, blue = Guests) ไม่ใช่สีที่แสดง สีจริงมาจาก `bandColors` / `awardBand()`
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
| `spellring` | `sparkPortal.js` | `sparkCard.js` |
| `followspot` (เดี่ยวเท่านั้น) | `followSpot.js` | `spotCard.js` |
| `fireworks` | `fireworkNight.js` (หมู่บ้าน พลุ และจังหวะ), `fireworkDigits.js` (ตัวเลขที่ทำจากพลุ ไม่ใช้ฟอนต์: เส้นเลขใน `LINES` และ 7 แบบใน `KINDS` ชื่อตรงกับทรงพลุใน `SHELLS`) เลขลุกต่อบนการ์ดด้วย `carryFire` จนพลุสีของกลุ่มระเบิด | `fireworkCard.js` |
| `candles` | `candleHope.js` | `candleWax.js` |
| `stamp` | `stampDesk.js`, `stampTool.js` | `stampPress.js` |
| `sparkler` | `sparkWrite.js` | `sparkTrace.js` |
| `plane` | `paperVillage.js` | `paperMail.js` |
| `lanterns` (กลุ่มเท่านั้น) | `lanternNight.js` | `lanternLight.js` |

- ฉากที่มี reveal แต่ไฟล์ฉากอยู่ที่ราก: `gift` / `gifts` = `giftPile.js`, `bauble` = `baubleBurst.js`, `darts` = `dartSky.js` + `balloonArt.js`
- กลุ่มที่มีไฟล์ฉากของตัวเอง: `scenes/polaroidGroup.js`, `baubleGroup.js` (ใช้ `baubleBurst.js` ร่วมกับฉากเดี่ยว) และ `starGroup.js` (ดาว 5 แบบไม่ซ้ำกันอยู่ใน `starKinds.js`: รูปทรง หาง และท่าบิน ทุกดวงและทุกเลขเป็นสีขาวเหมือนกันตามที่ผู้ใช้กำหนด เลขเป็นกลุ่มดาวใน `starDigits.js` วาดทับตำแหน่งตัวอักษรจริง และตามไปบนการ์ดจนจบขั้นสี ใช้ `drawStar` ของ `star.js` และ reveal เดียวกับฉากเดี่ยว)
- เครื่องมือร่วม: `paintKit.js` (วาดพื้นฐาน), `scenes/kit.js` (ไม้ ทองเหลือง เงา `play` `layer` `number`), `scenes/paperArt.js` (กระดาษ), `sharedArt.js` (ภาพโพลารอยด์)
- ไฟล์ `.js` ไม่ถูกตรวจ type ถ้าเปลี่ยน export ที่ไฟล์ `.ts` ใช้ ต้องแก้ `.d.ts` คู่กัน

### เพิ่มหรือลบฉากเดี่ยว

1. `scenes/<id>.js` และ `scenes/<id>Reveal.js`
2. ลงทะเบียน reveal ใน `scenes/reveals.js`
3. import และ `def("<id>", ชื่อ, คำอธิบาย, scene, ms?)` ใน `engine.js` (ใส่ `ms` เมื่อฉากต้องการเวลาของตัวเอง)
4. ถ้ามีคู่แบบกลุ่ม แก้ `groupEngine.js` ให้หน้าตาตรงกันในรอบเดียวกัน กลุ่มใช้ reveal เดียวกันได้ด้วย `own:<id>`
5. อัปเดต `animation-list.html` และภาพใน `animation-previews/` (`draw-<id>.jpg`, `cheer-<id>.jpg`)
6. ลองด้วยปุ่ม **ทดลอง** ในหน้า Admin

ฉากต้องเรียก `c.final(...)` กับตัวที่แสดงเลขจริง เพื่อให้เลขต่อเนื่องไปยังการ์ดผล และต้องจบภายในเวลา `c.D`

### กติกาการออกแบบ (ผู้ใช้กำหนด)

- ห้ามภาพหรือคำแนวพนัน/คาสิโน (สล็อต วงล้อ ไพ่ "โชค" "ลุ้น") ให้ใช้ "ผู้ได้รับรางวัล"
- แสดงเลขก่อน แล้วจึงแสดงสีกลุ่ม ก่อนถึงขั้นสีห้ามมีอะไรใบ้กลุ่ม รวมถึงของประกอบฉากสีส้มหรือเหลืองสด (สีเริ่มต้นของ wristband)
- เลขในฉากและตอน reveal เป็นเลขเปล่า ไม่มีการ์ดหรือกรอบ
- แต่ละ phase ไม่เกินราว 2 วินาที ยกเว้นฉากที่กำหนดเวลาเอง และแบบกลุ่มที่ใช้เวลาตาม `drawDurationFor()` (แยกตามจำนวนรางวัล ค่าเริ่มต้น 2–5 รางวัล = 3.2–5 วินาที)
- ใช้โทนที่เข้ากับเวทีสีเขียว: เขียวเข้ม ครีม ไม้เก่า ทองหม่น แดงไวน์
- ฉากที่ผู้ใช้สั่งเอาออกแล้ว ห้ามนำกลับมา: เลื่อนซานต้า เช็ดกระจก ย่างหมู ยิงลูกโป่ง จดหมายจากขั้วโลกเหนือ หน้าต่างน้ำแข็ง ถุงเท้าคริสต์มาส แต่งหน้าคุกกี้ไอซิ่ง สายพานติดฉลาก โรงงานของเล่นเอลฟ์ ป้ายสนามบิน โคมลอยแบบเดี่ยว (แบบกลุ่มยังอยู่) นาฬิกากุ๊กกู (แบบกลุ่ม)

## จุดที่ต้องแก้พร้อมกัน

- **เพิ่มภาพหน้าพัก:** `STANDBY_STYLES` / `STANDBY_SCENES` ใน `domain.ts`, `StandbyVariants.tsx` และ `Standby.tsx` แต่ละฉากมี 3 ช่วงเวลา คือชื่อเปล่า (กลางวัน), `Starry` และ `Snow`
- **เพิ่มเพลงการแสดง:** `PERFORMANCE_IDS` ใน `domain.ts` และ `performances` ใน `Performance.tsx`
- **เปลี่ยนสี wristband:** `bandPalette` ใน `domain.ts` สีตัวเลขบนการ์ด (`CARD_INK`) ต้องตรงกับ `inkFor` ใน `engine.js`

## ข้อควรระวัง

- อาจมีหลายแชตแก้โฟลเดอร์นี้พร้อมกัน แก้เฉพาะส่วนของงาน และดู `git status` ก่อนย้อนหรือลบสิ่งที่ไม่ได้ทำเอง
- ถ้าปิด "Animation effects" ใน Windows แอปจะเห็นเป็น reduced motion และไม่เล่นฉากจับรางวัล
- ฟอนต์ เพลง และภาพต้องรวมอยู่ในแอป ห้ามโหลดจากอินเทอร์เน็ตตอนใช้งาน
