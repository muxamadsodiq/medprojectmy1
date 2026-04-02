# Interaktiv 3D Tibbiy Diagnostika

Ushbu loyiha Three.js asosida .glb formatdagi erkak tana modelini yuklaydi va foydalanuvchi bosgan nuqtaga qarab simptom savollarini beradi.

## Ishga tushirish

1. VS Code ichida loyiha papkasini oching.
2. `index.html` faylini `Live Server` orqali ishga tushiring.
3. Model fayli loyiha ildizida bo'lishi kerak: `anatomy_study_male.glb`.

## Asosiy imkoniyatlar

- Three.js + GLTFLoader orqali 3D model yuklanadi.
- Raycaster orqali foydalanuvchi bosgan nuqta koordinatasi olinadi.
- Model `Bounding Box` bo'yicha normalizatsiya qilinib, virtual segmentlar aniqlanadi.
- Agar to'g'ridan-to'g'ri segmentga tushmasa, eng yaqin virtual hotspot hisoblanadi.
- Har bir tana qismi uchun 3-4 bosqichli `Ha/Yo'q` diagnostik savollar zanjiri ishlaydi.
- Natijada quyidagilar ko'rsatiladi:
	- taxminiy shubha qilinayotgan holat;
	- qaysi mutaxassisga murojaat qilish;
	- xavf darajasi;
	- amaliy tavsiya.

## Tana qismlarini kod orqali aniqlash

`script.js` ichida segmentlar ikki usulda berilgan:

- `bodyRegionBoxes`: model bounding boxiga nisbatan foiz (0..1) oralig'ida segmentlar.
- `bodyHotspots`: mayda anatomik joylar uchun markaziy nuqtalar.

Hozirgi qamrov (23 hudud):

- ko'z o'ng/chap;
- tishlar;
- tomoq;
- yurak sohasi;
- o'ng qovurg'a osti (jigar);
- chap qovurg'a osti (taloq);
- oshqozon;
- qorin pastki o'ng (appenditsit sohasi);
- qorin pastki chap;
- buyrak o'ng/chap (orqa);
- bo'yin old/orqa;
- bel;
- tizza o'ng/chap;
- tirsak o'ng/chap;
- barmoqlar o'ng/chap;
- tovon o'ng/chap.

Xavf darajalari quyidagicha ishlatiladi:

- Past
- O'rta
- Yuqori
- Shoshilinch

## Muhim eslatma

Bu tizim yakuniy tibbiy tashxis bermaydi. U Mayo Clinic va NHS uslubidagi ochiq manbalarda uchraydigan umumiy simptom yo'nalishlariga tayangan holda foydalanuvchini to'g'ri mutaxassisga yo'naltirish uchun mo'ljallangan.
