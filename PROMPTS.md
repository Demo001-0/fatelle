# برومبتس موديل اللبس – Fatelle

## الخطوات
1. ولّدي صورة لكل قطعة بأداة صور (ChatGPT أو Gemini أو Midjourney).
2. حوّلي الصور لـ 3D بأداة image-to-3D (زي Meshy أو Tripo أو Hunyuan3D).
3. ركّبي القطع على المانيكان في Blender (خطوة لازمة، الأدوات بتطلّع كل قطعة بمقاس ومكان مختلف).
4. صدّري كل قطعة GLB وحطيها في `assets/models/` بالاسم المكتوب.

## 1) المانيكان — `mannequin.glb`
ابدئي بيه، وارفعي صورته مع كل قطعة بعد كده كمرجع للمقاس.

```
Full-body female fashion display mannequin, smooth matte white, faceless egg-shaped head, no hair, wearing a plain matte ivory full-coverage base layer (high neck, long sleeves, ankle length, skin-tight). Height 170 cm, relaxed A-pose with arms about 25 degrees away from the body, fingers slightly apart, feet flat and hip-width apart. Strict front view, orthographic look, whole figure from head to toe centred, pure light grey background, soft even studio light, no shadows, no props, no text. Vertical 2:3.
```

### باقي الزوايا (في نفس المحادثة، لكل صورة لوحدها)

```
Exactly the same object, same proportions, same pose, colours, lighting and framing. Now show the strict LEFT SIDE view.
```

```
Exactly the same object, same proportions, same pose, colours, lighting and framing. Now show the strict BACK view.
```

## 2) القطع
ارفعي صورة المانيكان مع البرومبت واكتبي: `match the body size of the attached reference`. وبعدها اطلبي الجنب والضهر بالبرومبتين اللي فوق.

### حجاب شيفون زيتوني — `hijab-1.glb`

```
Olive green chiffon hijab, already wrapped around a head and draped over the shoulders and upper chest, soft folds, matte, slightly sheer edges, face opening oval and clean. Product shot of the garment alone, invisible-mannequin (ghost) style, shaped for a 170 cm woman in a relaxed A-pose with arms 25 degrees from the body. Strict front view, orthographic look, entire item visible and centred, pure light grey background, soft even light, no shadows, no person, no text, realistic fabric texture.
```

### حجاب جيرسيه وردي — `hijab-2.glb`

```
Dusty pink jersey hijab, already wrapped around a head with a snug face frame and one end over the left shoulder, thick soft stretch fabric. Product shot of the garment alone, invisible-mannequin (ghost) style, shaped for a 170 cm woman in a relaxed A-pose with arms 25 degrees from the body. Strict front view, orthographic look, entire item visible and centred, pure light grey background, soft even light, no shadows, no person, no text, realistic fabric texture.
```

### فستان داخلي أوف وايت — `dress-1.glb`

```
Off-white modest inner dress, ankle length, long fitted sleeves, round high neckline, straight slim A-line cut, smooth crepe. Product shot of the garment alone, invisible-mannequin (ghost) style, shaped for a 170 cm woman in a relaxed A-pose with arms 25 degrees from the body. Strict front view, orthographic look, entire item visible and centred, pure light grey background, soft even light, no shadows, no person, no text, realistic fabric texture.
```

### فستان داخلي أسود — `dress-2.glb`

```
Black modest inner dress, ankle length, long fitted sleeves, round high neckline, straight slim A-line cut, matte crepe. Product shot of the garment alone, invisible-mannequin (ghost) style, shaped for a 170 cm woman in a relaxed A-pose with arms 25 degrees from the body. Strict front view, orthographic look, entire item visible and centred, pure light grey background, soft even light, no shadows, no person, no text, realistic fabric texture.
```

### عباية كتان مفتوحة زيتوني — `abaya-1.glb`

```
Olive green linen open-front abaya, ankle length, loose straight cut, long sleeves with turned-back cuffs, narrow front placket, no belt, visible linen weave. Front hangs open 12 cm. Product shot of the garment alone, invisible-mannequin (ghost) style, shaped for a 170 cm woman in a relaxed A-pose with arms 25 degrees from the body. Strict front view, orthographic look, entire item visible and centred, pure light grey background, soft even light, no shadows, no person, no text, realistic fabric texture.
```

### عباية كريب سوداء مطرزة — `abaya-2.glb`

```
Black crepe open-front abaya, ankle length, flowing wide cut, wide long sleeves, fine muted-gold embroidery along both front edges and cuffs. Front hangs open 12 cm. Product shot of the garment alone, invisible-mannequin (ghost) style, shaped for a 170 cm woman in a relaxed A-pose with arms 25 degrees from the body. Strict front view, orthographic look, entire item visible and centred, pure light grey background, soft even light, no shadows, no person, no text, realistic fabric texture.
```

### كعب بيج — `shoes-1.glb`

```
A pair of beige matte leather pointed-toe pumps with a 5 cm kitten heel, both shoes side by side. Single product only, three-quarter front view, entire item visible and centred, pure light grey background, soft even light, no shadows, no person, no text, photorealistic.
```

### سنيكرز أبيض — `shoes-2.glb`

```
A pair of minimal white leather low-top sneakers with white soles, no logo, both shoes side by side. Single product only, three-quarter front view, entire item visible and centred, pure light grey background, soft even light, no shadows, no person, no text, photorealistic.
```

### شنطة كتف جملي — `bag-1.glb`

```
Camel tan leather shoulder bag, medium size, soft structured shape, single shoulder strap, small gold clasp, no logo. Single product only, three-quarter front view, entire item visible and centred, pure light grey background, soft even light, no shadows, no person, no text, photorealistic.
```

### شنطة يد سوداء — `bag-2.glb`

```
Black leather top-handle handbag, small structured trapezoid shape, gold hardware, no logo. Single product only, three-quarter front view, entire item visible and centred, pure light grey background, soft even light, no shadows, no person, no text, photorealistic.
```

## 3) إعدادات أداة الـ 3D
ارفعي صور القدّام والجنب والضهر (لو الأداة بتقبل أكتر من صورة). ولو فيه خانة وصف:

```
Clean game-ready mesh, single object, accurate to the reference images, symmetrical where the design is symmetrical, PBR textures 1024px, no base, no stand, no background geometry.
```

## 4) التركيب في Blender
- استوردي `mannequin` وظبطي طوله 1.70 م، ورجليه على الأرض عند (0,0,0)، ووشه لقدّام (ناحية -Y).
- استوردي القطعة وكبّريها وحرّكيها لحد ما تلبس على الجسم. استخدمي Sculpt > Grab لأي حتة داخلة في الجسم.
- ترتيب الطبقات من جوه لبره: الفستان، بعده العباية (أوسع شوية)، بعدها الحجاب فوق الكل.
- الشنطة تتحط في الإيد أو على الكتف في مكانها النهائي.
- حددي الكل واعملي Apply > All Transforms.
- صدّري كل قطعة لوحدها: File > Export > glTF 2.0 (.glb) مع Selected Objects، من غير ما تحركيها من مكانها.
- الحجم المستهدف: أقل من 30 ألف مثلث و3 ميجا للقطعة (Decimate لو زادت).

## 5) صور الكروت (المصغّرة)
صورة القطعة نفسها بخلفية شفافة، حطيها في `assets/images/dressing/` واكتبي مسارها في `img` جوه `js/data/dressing.js`.

## 6) التجربة
شغّلي الموقع من سيرفر (مثلًا `python -m http.server`)، مش بفتح الملف مباشرة. أول ما `mannequin.glb` يتحط هيظهر مكان الصور.

## مهم قبل البيع
قطع اللبس (`dr-hijab-1` … `dr-bag-2`) لازم تتضاف في جدول `products` في Supabase بنفس الـ id والسعر و`hidden = true`، وإلا الطلب هيترفض وقت الدفع.
