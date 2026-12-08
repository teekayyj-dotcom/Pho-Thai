# Content brief

The client's brief for content, languages, visual direction and guardrails, recorded as received (2026-12-08). Vietnamese originals are kept, with English added.
Implementation details live in [architecture.md](./architecture.md) (§5 i18n, §7.5 steam motion, §8 design system, §9 content model and guardrails) and
[implementation-plan.md](./implementation-plan.md).

## 1. Main content: phở dishes

The main content is **phở dishes** (*các món phở*). There are 8 confirmed dishes and 1 proposed dish.

| # | Dish (Vietnamese original) | English description | Place in brief | Province after 1 Jul 2025 (code) | Status |
|---|---|---|---|---|---|
| 1 | **Phở Hà Nội** | Hà Nội phở | Hà Nội | Hà Nội (01) | confirmed |
| 2 | **Phở Nam Định** | Nam Định phở | Nam Định | **Ninh Bình (37)**: Nam Định merged into Ninh Bình | confirmed |
| 3 | **Phở Huế** | Huế phở | Huế | Huế (46) | confirmed |
| 4 | **Phở Sài Gòn** | Sài Gòn phở | Sài Gòn / TP. Hồ Chí Minh | TP. Hồ Chí Minh (79) | confirmed |
| 5 | **Phở khô Pleiku** (Gia Lai) | "dry" phở of Pleiku, served with the broth on the side | Pleiku, Gia Lai | Gia Lai (52) | confirmed |
| 6 | **Phở Tráng Kìm** (Hà Giang, *tráng bánh tay*) | Tráng Kìm phở with hand-poured, hand-steamed rice sheets | Tráng Kìm, Hà Giang | **Tuyên Quang (08)**: Hà Giang merged into Tuyên Quang | confirmed |
| 7 | **Phở vịt quay Cao Bằng** | Cao Bằng roast-duck phở | Cao Bằng | Cao Bằng (04) | confirmed |
| 8 | **Phở cuốn Trúc Bạch** (Hà Nội) | rolled phở of the Trúc Bạch area | Trúc Bạch, Hà Nội | Hà Nội (01) | confirmed |
| 9 | **Phở hải sản Quảng Ninh** | Quảng Ninh seafood phở | Quảng Ninh | Quảng Ninh (22) | **proposed, pending confirmation** (*đề xuất, chờ xác nhận*) |

The province mapping was verified on 2026-12-08 against two 34-province datasets (see architecture §9.1). Still open: the post-2025 commune name for Tráng Kìm and the ward name for Trúc Bạch. District level was abolished and communes and wards were reorganised in 2025.

**Asset status:** text, photos, logo and identity files **do not exist yet**. Everything ships with placeholders first (implementation plan, Phase 2b).

## 2. Languages

- The **logo lockup** uses **English as the primary language**, with **Thai** and **Vietnamese** alongside it.
- The website will **provisionally support all three: `en`, `th`, `vi`**. This replaces the earlier vi/th-only plan. The first-visit language gate offers three choices (English · ภาษาไทย · Tiếng Việt), and the choice is persisted and can be switched later.

## 3. Visual requirements

| Original intent (Vietnamese terms where given) | English |
|---|---|
| Tinh tế, nhất quán, giàu thông tin. Không lòe loẹt nhưng không u tối | Refined, consistent, informative. **Not flashy, but not gloomy** |
| **Ngũ hành** | The **five elements** (Kim, Mộc, Thủy, Hỏa, Thổ: metal, wood, water, fire, earth) as the organising motif |
| **Giọt sương** | **Dewdrops** |
| **Nồi nước dùng** | **The broth pot** |
| **Làn hơi hương vị đi qua các miền di sản** | **Flavour steam drifting through the heritage regions** (the core visual narrative) |
| **Hơi nước** màu trắng ấm | **Warm-white steam** |

### Moodboard

Reference: `docs/references/theme-moodboard-01.jpg`.

It shows a hand-painted **watercolor** on **warm cream paper** and a **teal/jade watercolor wash**. A **golden rice husk** opens to release **white rice-noodle ribbons** that flow like **silky steam**
toward a **copper pot of golden broth** with **star anise, cinnamon, cardamom and ginger**. A **hand with a ladle** stirs the pot, **warm-white steam** rises, and there is **peach/terracotta splatter**.

The client wants it **elegant and simple, with the steam silky and flowing**.

Palette sampled from this image: architecture §8.2 (`paper #F6F1DF`, `jade #4A9280`, `broth #D1AF73`, `copper #BF835E`, `ink #3A2214` star-anise brown, `steam #FDFAF2`, `terracotta #C47A5A`, …).

## 4. Guardrails (mandatory)

| # | Rule | Applies to | Enforcement |
|---|---|---|---|
| G1 | Use **steam** (*hơi nước* · ไอน้ำ). **Never** use the image or the word **"smoke"** (*khói* · ควัน) in any language | text, alt text, illustrations, animation | `check:content` lint + asset review |
| G2 | **No bamboo** (*cây tre, tre trúc* · ไผ่ · bamboo) | illustrations, decorative motifs, text | asset review + lint (allowlists the proper noun "Trúc Bạch") |
| G3 | When depicting **Bangkok**: **no religious or royal symbols** | illustrations, photos, icons | asset review (`review.noReligiousRoyalSymbols`) |
| G4 | **Never claim phở is "UNESCO heritage"** | all text in all languages | lint: "UNESCO" only in the approved key `heritage.unescoDossier` |
| G5 | Correct heritage status: **Phở Hà Nội and Phở Nam Định are national intangible cultural heritage of Vietnam** (*di sản văn hóa phi vật thể quốc gia*), source: *Nhân Dân*. **A UNESCO dossier is being prepared** (*đang lập hồ sơ UNESCO*) | heritage copy | exact approved wording, sourced in `docs/content-sources.md` |
| G6 | (Project-wide, from the original brief) Hoàng Sa and Trường Sa always shown and labelled as Vietnamese, in every language. Use Biển Đông / East Sea | map, labels | map acceptance criteria + lint |

### Approved heritage wording (to be finalised by translators)

| | en | vi | th |
|---|---|---|---|
| Status | Phở Hà Nội and Phở Nam Định are listed as national intangible cultural heritage of Vietnam. | Phở Hà Nội và Phở Nam Định là di sản văn hóa phi vật thể quốc gia. | *(translator)* |
| UNESCO | A dossier for UNESCO is being prepared. | Hồ sơ đề nghị UNESCO đang được xây dựng. | *(translator)* |

## 5. Open questions for the client

1. Confirm or drop **Phở hải sản Quảng Ninh**.
2. Logo and identity: timeline, and whether the EN/TH/VI lockup arrives as SVG.
3. Illustrator: commissioned or in-house, and the number of illustrations per dish.
4. Is "Phở Huế" intended as a distinct local style (it is less documented than the others)? Please provide sources.
5. Is the English language final or provisional, and should the default for unknown browsers be English?
