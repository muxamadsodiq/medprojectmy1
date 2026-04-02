import * as THREE from "./vendor/three/three.module.js";
import { OrbitControls } from "./vendor/three/OrbitControls.js";
import { GLTFLoader } from "./vendor/three/GLTFLoader.js";

const MODEL_PATHS = {
  male: "./malebody.glb",
  female: "./femalebody.glb",
  fallbackMale: "./anatomy_study_male.glb",
};

const riskStyle = {
  Past: "var(--ok)",
  "O'rta": "var(--warn)",
  Yuqori: "var(--danger)",
  Shoshilinch: "var(--critical)",
};

const O = (diagnosis, specialist, route, risk, advice) => ({
  diagnosis,
  specialist,
  route,
  risk,
  advice,
});

const tree = {
  eye: [
    { q: "Ko'rish to'satdan pasaydimi?", yes: 1, no: 2 },
    {
      q: "Ko'z qizarishi, kuchli og'riq va ko'ngil aynishi bormi?",
      yes: O("O'tkir glaukoma ehtimoli", "Oftalmolog", "Shoshilinch oftalmologiya", "Shoshilinch", "Darhol shoshilinch yordamga murojaat qiling."),
      no: 3,
    },
    {
      q: "Qichishish, yoshlanish va allergiya belgisi bormi?",
      yes: O("Allergik kon'yunktivit ehtimoli", "Oftalmolog/Allergolog", "Poliklinika ko'rigi", "Past", "Rejali qabulga yoziling."),
      no: 3,
    },
    {
      q: "Ko'z oldida chaqnash yoki qora nuqtalar ko'paydimi?",
      yes: O("To'r parda shikastlanishi ehtimoli", "Oftalmolog", "Ko'z markazi", "Yuqori", "Bugunning o'zida ko'rikdan o'ting."),
      no: O("Ko'z charchashi yoki quruq ko'z ehtimoli", "Oftalmolog", "Rejali ko'rik", "O'rta", "Ekran yuklamasini kamaytiring va saqlansa ko'rikdan o'ting."),
    },
  ],
  teeth: [
    { q: "Og'riq urib turuvchi va kuchlimi?", yes: 1, no: 2 },
    {
      q: "Yuzda shish yoki isitma bormi?",
      yes: O("Tish ildizi absessi ehtimoli", "Stomatolog", "Stomatologiya shoshilinch xonasi", "Yuqori", "Bugun stomatologga boring."),
      no: 3,
    },
    {
      q: "Sovuq-issiqga keskin sezgirlik bormi?",
      yes: O("Emal yemirilishi yoki dentin sezgirligi", "Stomatolog", "Rejali stomatologiya", "Past", "Rejali davolashni boshlang."),
      no: 3,
    },
    {
      q: "Jag' bo'g'imida ochib-yopishda og'riq kuchayadimi?",
      yes: O("TMJ disfunktsiyasi ehtimoli", "Stomatolog/Jag' jarrohi", "Stomatologik bo'g'im ko'rigi", "O'rta", "Yaqin kunlarda mutaxassis ko'rigiga boring."),
      no: O("Karies yoki pulpit ehtimoli", "Stomatolog", "Stomatolog qabuli", "O'rta", "1-2 kun ichida davolanishni boshlang."),
    },
  ],
  throat: [
    { q: "Yutinishda kuchli og'riq bormi?", yes: 1, no: 2 },
    {
      q: "Isitma va tomoqda oq qoplama bormi?",
      yes: O("Bakterial tonzillit ehtimoli", "LOR", "LOR poliklinika", "Yuqori", "Bugun LOR ko'rigidan o'ting."),
      no: 3,
    },
    {
      q: "Ovoz bo'g'ilishi 2 haftadan oshdimi?",
      yes: O("Hiqildoq yallig'lanishi/tuguncha ehtimoli", "LOR", "LOR endoskopik tekshiruv", "O'rta", "Rejali tekshiruvdan o'ting."),
      no: 3,
    },
    {
      q: "Nafas olish qiyinlashuvi bormi?",
      yes: O("Nafas yo'li torayishi ehtimoli", "LOR yoki Tez yordam", "Shoshilinch bo'lim", "Shoshilinch", "Darhol tez yordam chaqiring."),
      no: O("Virusli faringit ehtimoli", "Terapevt", "Birlamchi bo'g'in", "Past", "Suyuqlik iching, kuchaysa shifokorga boring."),
    },
  ],
  heart: [
    { q: "Og'riq chap qo'l yoki jag'ga tarqalyaptimi?", yes: 1, no: 2 },
    {
      q: "Sovuq ter va nafas qisishi birgami?",
      yes: O("O'tkir koronar sindrom ehtimoli", "Kardiolog", "Kardiologik shoshilinch bo'lim", "Shoshilinch", "Darhol 103 ga qo'ng'iroq qiling."),
      no: 3,
    },
    {
  ribBack: [
    { q: "Chuqur nafas olganda og'riq kuchayadimi?", yes: 1, no: 2 },
    {
      q: "Bosganda qovurg'a cheti sanchadimi?",
      yes: O("Qovurg'a oralig'i mushak zo'riqishi", "Terapevt/Travmatolog", "Rejali ko'rik", "O'rta", "Dam bering, kuchaysa ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Yaqinda yo'tal, kuchli harakat yoki urilish bo'lganmi?",
      yes: O("Qovurg'a lat yeyishi yoki qovurg'a atrofi yallig'lanishi", "Travmatolog", "Travmatologiya", "Yuqori", "Bugun ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Og'riq aylanganda yoki yo'talganda kuchayadimi?",
      yes: O("Plevra yoki qovurg'a atrofi irritatsiyasi", "Pulmonolog/Terapevt", "Terapiya bo'limi", "Yuqori", "Nafas bilan bog'liq og'riqda shifokorga boring."),
      no: O("Qovurg'a sohasida mushak zo'riqishi", "Terapevt", "Birlamchi bo'g'in", "Past", "Kuzatib boring, saqlansa ko'rik qiling."),
    },
  ],
      q: "Nafas olganda yoki yo'talda og'riq kuchayadimi?",
      yes: O("Plevra/o'pka kelib chiqishi ehtimoli", "Pulmonolog/Terapevt", "Terapiya bo'limi", "Yuqori", "Bugun shifokor ko'rigiga boring."),
      no: 3,
    },
    {
      q: "Og'riq ovqatdan keyin kuydiruvchi ko'rinishdami?",
      yes: O("Refluks bilan bog'liq ko'krak og'rig'i", "Gastroenterolog", "Gastroenterologiya", "O'rta", "Rejali tekshiruvdan o'ting."),
      no: O("Mushaklararo ko'krak og'rig'i ehtimoli", "Terapevt", "Birlamchi bo'g'in", "O'rta", "EKGni ham tekshirtiring."),
    },
  ],
  liver: [
    { q: "Ko'z oqi yoki terida sarg'ayish bormi?", yes: 1, no: 2 },
    {
      q: "Og'izda achchiq ta'm va ko'ngil aynish bormi?",
      yes: O("Jigar/o't yo'li zararlanishi ehtimoli", "Gastroenterolog/Infeksionist", "Gastroenterologiya bo'limi", "Yuqori", "Bugun laborator tekshiruv bilan ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "O'ng qovurg'a ostida og'irlik yog'li ovqatdan keyin kuchayadimi?",
      yes: O("O't pufagi disfunktsiyasi ehtimoli", "Gastroenterolog", "UZI + gastro qabuli", "O'rta", "1-2 kun ichida UZI qiling."),
      no: 3,
    },
    {
      q: "Isitma va kuchli qorin og'rig'i bormi?",
      yes: O("O'tkir qorin holati ehtimoli", "Jarroh", "Shoshilinch jarrohlik", "Shoshilinch", "Darhol shoshilinch yordamga boring."),
      no: O("Funktsional jigar noqulayligi ehtimoli", "Terapevt", "Birlamchi bo'g'in", "O'rta", "Rejali tekshiruvdan o'ting."),
    },
  ],
  spleen: [
    { q: "Chap qovurg'a ostida bosuvchi og'riq bormi?", yes: 1, no: 2 },
    {
      q: "Yaqinda infeksiya yoki urilish bo'lganmi?",
      yes: O("Taloq kattalashuvi yoki shikastlanishi ehtimoli", "Gematolog/Jarroh", "Shifoxona diagnostikasi", "Yuqori", "Bugun shifokorga murojaat qiling."),
      no: 3,
    },
    {
      q: "Og'riq chap yelkaga tarqalyaptimi?",
      yes: O("Qorin ichki a'zo ta'sirlanishi ehtimoli", "Jarroh", "Shoshilinch tekshiruv", "Yuqori", "Kechiktirmasdan ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Isitma va holsizlik bormi?",
      yes: O("Infeksion jarayon ehtimoli", "Terapevt/Infeksionist", "Terapiya bo'limi", "O'rta", "24 soat ichida ko'rikdan o'ting."),
      no: O("Mushaklararo og'riq ehtimoli", "Terapevt", "Birlamchi bo'g'in", "Past", "Kuzatib boring, saqlansa shifokorga boring."),
    },
  ],
  stomach: [
    { q: "Og'riq ovqatdan keyin kuydiruvchi tusdami?", yes: 1, no: 2 },
    {
      q: "Qorin dam bo'lishi va kekirish bormi?",
      yes: O("Gastrit yoki dispepsiya ehtimoli", "Gastroenterolog", "Gastro qabuli", "O'rta", "Rejali ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Qora najas yoki qonli qusish bo'lganmi?",
      yes: O("Oshqozon yarasi asorati ehtimoli", "Gastroenterolog/Jarroh", "Shoshilinch bo'lim", "Shoshilinch", "Darhol shoshilinch yordamga murojaat qiling."),
      no: 3,
    },
    {
      q: "Och qolganda og'riq kuchayib, ovqatdan keyin kamayadimi?",
      yes: O("Yara kasalligi ehtimoli", "Gastroenterolog", "Endoskopik tekshiruv", "Yuqori", "Yaqin kunlarda endoskopiya qiling."),
      no: O("Funktsional oshqozon bezovtaligi", "Terapevt", "Birlamchi bo'g'in", "Past", "Ovqatlanishni tartibga soling."),
    },
  ],
  appendix: [
    { q: "Og'riq kindikdan pastki o'ng qoringa ko'chdimi?", yes: 1, no: 2 },
    {
      q: "Ko'ngil aynishi yoki isitma bormi?",
      yes: O("Appenditsit ehtimoli", "Jarroh", "Shoshilinch jarrohlik", "Shoshilinch", "Darhol shifoxonaga boring."),
      no: 3,
    },
    {
      q: "Bosganda og'riq kuchayib, qo'yib yuborganda oshadimi?",
      yes: O("Qorin parda ta'sirlanishi ehtimoli", "Jarroh", "Shoshilinch diagnostika", "Yuqori", "Bugunning o'zida shifokorga boring."),
      no: 3,
    },
    {
      q: "Ich ketishi yoki ich qotishi ham bormi?",
      yes: O("Ichak yallig'lanishi ehtimoli", "Terapevt/Gastroenterolog", "Terapiya qabuli", "O'rta", "24 soat ichida ko'rikdan o'ting."),
      no: O("Qorin devori mushak zo'riqishi", "Terapevt", "Birlamchi bo'g'in", "Past", "Kuzating, kuchaysa darhol murojaat qiling."),
    },
  ],
  kidney: [
    { q: "Bel yonida sanchuvchi og'riq bormi?", yes: 1, no: 2 },
    {
      q: "Og'riq chovga tarqalyaptimi yoki siydikda qon bormi?",
      yes: O("Buyrak toshi (renal kolika) ehtimoli", "Urolog", "Urologiya shoshilinch qabuli", "Yuqori", "Bugunning o'zida ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Isitma va siyishda achishish bormi?",
      yes: O("Siydik yo'li infeksiyasi/pielonefrit ehtimoli", "Urolog/Terapevt", "Terapiya/Urologiya", "Yuqori", "Bugun tahlillar bilan ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Yuzda shish yoki qon bosimi oshishi kuzatildimi?",
      yes: O("Buyrak funksiyasi buzilishi ehtimoli", "Nefrolog", "Nefrologiya", "Yuqori", "24 soat ichida laborator tekshiruv qiling."),
      no: O("Bel mushak zo'riqishi ehtimoli", "Terapevt", "Birlamchi bo'g'in", "O'rta", "Dam oling, saqlansa ko'rikdan o'ting."),
    },
  ],
  neckFront: [
    { q: "Yutinishda noqulaylik yoki og'riq bormi?", yes: 1, no: 2 },
    {
      q: "Bo'yinda shishgan limfa tugunlari bormi?",
      yes: O("Limfadenit yoki tomoq infeksiyasi ehtimoli", "LOR/Terapevt", "LOR poliklinika", "O'rta", "1-2 kun ichida ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Yurak urishi tezlashishi va vazn kamayishi bormi?",
      yes: O("Qalqonsimon bez faoliyati oshishi ehtimoli", "Endokrinolog", "Endokrinologiya", "Yuqori", "Qon tahlili bilan ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Nafas yutish qiyinlashuvi bormi?",
      yes: O("Bo'yin yumshoq to'qima shishi ehtimoli", "LOR", "Shoshilinch bo'lim", "Shoshilinch", "Darhol tez yordamga murojaat qiling."),
      no: O("Yengil old bo'yin mushak zo'riqishi", "Terapevt", "Birlamchi bo'g'in", "Past", "Kuzatuv va rejali ko'rik tavsiya etiladi."),
    },
  ],
  neckBack: [
    { q: "Bo'yin orqasida qotishish va harakat cheklanishi bormi?", yes: 1, no: 2 },
    {
      q: "Og'riq qo'lga tarqalib uvishish beradimi?",
      yes: O("Bo'yin osteoxondrozi yoki nerv siqilishi", "Nevrolog", "Nevrologiya qabuli", "O'rta", "Rejali nevrolog ko'rigiga yoziling."),
      no: 3,
    },
    {
      q: "Yaqinda travma yoki keskin burilish bo'lganmi?",
      yes: O("Mushak-pay cho'zilishi ehtimoli", "Travmatolog", "Travmatologiya", "O'rta", "Og'riq kuchli bo'lsa rentgen/MRT qiling."),
      no: 3,
    },
    {
      q: "Bosh og'riq va bosh aylanishi birgami?",
      yes: O("Servikogen bosh og'riq ehtimoli", "Nevrolog", "Nevrologiya", "O'rta", "Yaqin kunlarda ko'rikdan o'ting."),
      no: O("Statik zo'riqish bilan bog'liq bo'yin og'rig'i", "Terapevt", "Birlamchi bo'g'in", "Past", "Ish holatini to'g'rilang va mashq qiling."),
    },
  ],
  lowerBack: [
    { q: "Bel og'rig'i oyoqqa tarqaladimi?", yes: 1, no: 2 },
    {
      q: "Oyoqda uvishish yoki kuchsizlik bormi?",
      yes: O("Bel diski churrasi yoki nerv ildizi siqilishi", "Nevrolog/Neyroxirurg", "Neyrologik tekshiruv", "Yuqori", "24-48 soatda mutaxassisga boring."),
      no: 3,
    },
    {
      q: "Siydik tutolmaslik yoki oyoqlarda keskin holsizlik bormi?",
      yes: O("Kauda ekvina sindromi ehtimoli", "Neyroxirurg", "Shoshilinch neyroxirurgiya", "Shoshilinch", "Darhol tez yordamga murojaat qiling."),
      no: 3,
    },
    {
      q: "Og'riq og'ir ko'targandan keyin boshlanganmi?",
      yes: O("Bel mushak-pay zo'riqishi", "Ortoped", "Ortopediya qabuli", "O'rta", "Dam oling, saqlansa mutaxassisga boring."),
      no: O("Surunkali bel og'rig'i ehtimoli", "Terapevt/Nevrolog", "Reabilitatsiya va ko'rik", "O'rta", "Rejali tekshiruvni boshlang."),
    },
  ],
  knee: [
    { q: "Yurishda yoki zinada og'riq kuchayadimi?", yes: 1, no: 2 },
    {
      q: "Tizzada shish va issiqlik bormi?",
      yes: O("Sinovit yoki artrit ehtimoli", "Ortoped/Revmatolog", "Ortopediya", "Yuqori", "24 soatda ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Qulflanib qolish yoki qarsillash bormi?",
      yes: O("Menisk shikasti ehtimoli", "Ortoped", "MRT + ortopediya", "Yuqori", "MRT tavsiyasi bilan ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Yiqilgandan keyin oyoqqa tayanish qiyinmi?",
      yes: O("Bog'lam uzilishi yoki sinish ehtimoli", "Travmatolog", "Shoshilinch travmatologiya", "Shoshilinch", "Shoshilinch travmatologik yordamga boring."),
      no: O("Ortiqcha yuklama bilan bog'liq tizza og'rig'i", "Ortoped", "Rejali ortopediya", "Past", "Dam berish va rejali ko'rik tavsiya etiladi."),
    },
  ],
  elbow: [
    { q: "Bukganda-yozganda og'riq kuchayadimi?", yes: 1, no: 2 },
    {
      q: "Takroriy yuklama (sport/ish) bo'lganmi?",
      yes: O("Epikondilit yoki tendinit ehtimoli", "Ortoped", "Ortopediya", "O'rta", "Qo'lga dam berib, ortopedga boring."),
      no: 3,
    },
    {
      q: "Shish va qizarish bormi?",
      yes: O("Bursit yoki bo'g'im yallig'lanishi", "Ortoped", "Ortopediya", "Yuqori", "Bugun mutaxassis ko'rigiga boring."),
      no: 3,
    },
    {
      q: "Urilishdan keyin harakat cheklanganmi?",
      yes: O("Lat yeyish yoki sinish ehtimoli", "Travmatolog", "Travmatologiya", "Yuqori", "Rentgen tekshiruvini kechiktirmang."),
      no: O("Yengil mushak-pay zo'riqishi", "Terapevt", "Birlamchi bo'g'in", "Past", "Dam berish va yengil davolash tavsiya etiladi."),
    },
  ],
  fingers: [
    { q: "Barmoqlarda uvishish yoki igna sanchishi bormi?", yes: 1, no: 2 },
    {
      q: "Belgi kechasi kuchayadimi?",
      yes: O("Karpal tunnel sindromi ehtimoli", "Nevrolog", "Nevrologiya", "O'rta", "EMG tavsiyasi uchun mutaxassisga boring."),
      no: 3,
    },
    {
      q: "Bo'g'imlarda ertalab qotish bo'ladimi?",
      yes: O("Yallig'lanishli artrit ehtimoli", "Revmatolog", "Revmatologiya", "O'rta", "Rejali ko'rikdan o'ting."),
      no: 3,
    },
    {
      q: "Shikastdan keyin bukish qiyinmi?",
      yes: O("Pay shikasti yoki kichik sinish ehtimoli", "Travmatolog", "Travmatologiya", "Yuqori", "Bugun travmatologga murojaat qiling."),
      no: O("Yumshoq to'qima zo'riqishi", "Terapevt", "Birlamchi bo'g'in", "Past", "Kuzating, saqlansa ko'rikdan o'ting."),
    },
  ],
  heel: [
    { q: "Tongda birinchi qadamda og'riq kuchlimi?", yes: 1, no: 2 },
    {
      q: "Ko'p yurishdan keyin og'riq ortadimi?",
      yes: O("Plantar fastsiit ehtimoli", "Ortoped", "Ortopediya", "O'rta", "Tovon tayanchi va ortopedik ko'rik tavsiya etiladi."),
      no: 3,
    },
    {
      q: "Shish va qizarish bormi?",
      yes: O("Tovon yallig'lanishi ehtimoli", "Ortoped", "Ortopediya", "Yuqori", "Bugun shifokor ko'rigiga boring."),
      no: 3,
    },
    {
      q: "Yiqilishdan keyin oyoqqa tayanish qiyinlashdimi?",
      yes: O("Tovon sinishi ehtimoli", "Travmatolog", "Shoshilinch travmatologiya", "Shoshilinch", "Shoshilinch yordamga boring."),
      no: O("Ortiqcha yuklama bilan bog'liq tovon og'rig'i", "Terapevt/Ortoped", "Rejali ko'rik", "Past", "Yuklamani kamaytiring va kuzating."),
    },
  ],
};

const medicalKnowledgeBase = {
  forehead: { name: "Peshona", questions: tree.neckFront },
  crown: { name: "Bosh tepasi", questions: tree.neckFront },
  temple_right: { name: "Chakka o'ng", questions: tree.neckFront },
  temple_left: { name: "Chakka chap", questions: tree.neckFront },
  occiput: { name: "Bosh orqa (ensa)", questions: tree.neckBack },
  brow_right: { name: "Qosh o'ng", questions: tree.eye },
  brow_left: { name: "Qosh chap", questions: tree.eye },
  eye_right: { name: "Ko'z o'ng", questions: tree.eye },
  eye_left: { name: "Ko'z chap", questions: tree.eye },
  ear_right: { name: "Quloq o'ng", questions: tree.throat },
  ear_left: { name: "Quloq chap", questions: tree.throat },
  nose: { name: "Burun", questions: tree.throat },
  cheek_right: { name: "Yonoq o'ng", questions: tree.dental },
  cheek_left: { name: "Yonoq chap", questions: tree.dental },
  mouth: { name: "Og'iz", questions: tree.dental },
  teeth: { name: "Tishlar", questions: tree.teeth },
  chin: { name: "Iyak", questions: tree.dental },
  throat: { name: "Tomoq", questions: tree.throat },
  heart_zone: { name: "Yurak sohasi", questions: tree.heart },
  rib_back_right: { name: "Qovurg'a orqa o'ng", questions: tree.ribBack },
  rib_back_left: { name: "Qovurg'a orqa chap", questions: tree.ribBack },
  liver_zone: { name: "O'ng qovurg'a osti (jigar)", questions: tree.liver },
  spleen_zone: { name: "Chap qovurg'a osti (taloq)", questions: tree.spleen },
  stomach_zone: { name: "Oshqozon sohasi", questions: tree.stomach },
  appendix_zone: { name: "Qorin pastki o'ng (appenditsit sohasi)", questions: tree.appendix },
  lower_left_abd: { name: "Qorin pastki chap", questions: tree.appendix },
  pelvis_front: { name: "Chanoq old qismi", questions: tree.appendix },
  groin_right: { name: "Chov o'ng", questions: tree.kidney },
  groin_left: { name: "Chov chap", questions: tree.kidney },
  genital_zone: { name: "Jinsiy a'zo sohasi", questions: tree.kidney },
  kidney_right_back: { name: "Buyrak o'ng (orqa)", questions: tree.kidney },
  kidney_left_back: { name: "Buyrak chap (orqa)", questions: tree.kidney },
  buttock_right: { name: "Dumba o'ng", questions: tree.lowerBack },
  buttock_left: { name: "Dumba chap", questions: tree.lowerBack },
  neck_front: { name: "Bo'yin old", questions: tree.neckFront },
  neck_back: { name: "Bo'yin orqa", questions: tree.neckBack },
  lower_back: { name: "Bel", questions: tree.lowerBack },
  shoulder_right: { name: "Yelka o'ng", questions: tree.elbow },
  shoulder_left: { name: "Yelka chap", questions: tree.elbow },
  upper_arm_right: { name: "Yuqori qo'l o'ng", questions: tree.elbow },
  upper_arm_left: { name: "Yuqori qo'l chap", questions: tree.elbow },
  thigh_right: { name: "Son o'ng", questions: tree.knee },
  thigh_left: { name: "Son chap", questions: tree.knee },
  knee_right: { name: "Tizza o'ng", questions: tree.knee },
  knee_left: { name: "Tizza chap", questions: tree.knee },
  calf_right: { name: "Boldir o'ng", questions: tree.knee },
  calf_left: { name: "Boldir chap", questions: tree.knee },
  elbow_right: { name: "Tirsak o'ng", questions: tree.elbow },
  elbow_left: { name: "Tirsak chap", questions: tree.elbow },
  fingers_right: { name: "Barmoqlar o'ng", questions: tree.fingers },
  fingers_left: { name: "Barmoqlar chap", questions: tree.fingers },
  heel_right: { name: "Tovon o'ng", questions: tree.heel },
  heel_left: { name: "Tovon chap", questions: tree.heel },
};

const bodyRegionBoxes = [
  { key: "forehead", min: [0.43, 0.95, 0.74], max: [0.57, 1, 1] },
  { key: "crown", min: [0.42, 0.98, 0.52], max: [0.58, 1, 0.82] },
  { key: "temple_right", min: [0.29, 0.9, 0.62], max: [0.39, 0.97, 0.94] },
  { key: "temple_left", min: [0.61, 0.9, 0.62], max: [0.71, 0.97, 0.94] },
  { key: "occiput", min: [0.4, 0.88, 0], max: [0.6, 0.98, 0.46] },
  { key: "brow_right", min: [0.37, 0.92, 0.73], max: [0.46, 0.95, 1] },
  { key: "brow_left", min: [0.54, 0.92, 0.73], max: [0.63, 0.95, 1] },
  { key: "eye_right", min: [0.35, 0.9, 0.72], max: [0.48, 0.99, 1] },
  { key: "eye_left", min: [0.52, 0.9, 0.72], max: [0.65, 0.99, 1] },
  { key: "ear_right", min: [0.28, 0.86, 0.63], max: [0.35, 0.97, 0.95] },
  { key: "ear_left", min: [0.65, 0.86, 0.63], max: [0.72, 0.97, 0.95] },
  { key: "nose", min: [0.46, 0.86, 0.8], max: [0.54, 0.93, 1] },
  { key: "cheek_right", min: [0.35, 0.83, 0.76], max: [0.45, 0.9, 1] },
  { key: "cheek_left", min: [0.55, 0.83, 0.76], max: [0.65, 0.9, 1] },
  { key: "mouth", min: [0.42, 0.82, 0.79], max: [0.58, 0.87, 1] },
  { key: "teeth", min: [0.4, 0.82, 0.74], max: [0.6, 0.9, 1] },
  { key: "chin", min: [0.44, 0.77, 0.72], max: [0.56, 0.82, 1] },
  { key: "throat", min: [0.46, 0.74, 0.7], max: [0.54, 0.83, 1] },
  { key: "heart_zone", min: [0.52, 0.56, 0.45], max: [0.7, 0.72, 0.95] },
  { key: "rib_back_right", min: [0.25, 0.54, 0], max: [0.44, 0.74, 0.46] },
  { key: "rib_back_left", min: [0.56, 0.54, 0], max: [0.75, 0.74, 0.46] },
  { key: "liver_zone", min: [0.28, 0.47, 0.4], max: [0.47, 0.6, 0.92] },
  { key: "spleen_zone", min: [0.53, 0.47, 0.4], max: [0.72, 0.6, 0.92] },
  { key: "stomach_zone", min: [0.43, 0.44, 0.46], max: [0.58, 0.58, 0.95] },
  { key: "appendix_zone", min: [0.31, 0.33, 0.46], max: [0.47, 0.45, 0.95] },
  { key: "lower_left_abd", min: [0.53, 0.33, 0.46], max: [0.69, 0.45, 0.95] },
  { key: "pelvis_front", min: [0.42, 0.25, 0.5], max: [0.58, 0.36, 1] },
  { key: "groin_right", min: [0.33, 0.22, 0.48], max: [0.45, 0.34, 0.95] },
  { key: "groin_left", min: [0.55, 0.22, 0.48], max: [0.67, 0.34, 0.95] },
  { key: "genital_zone", min: [0.45, 0.18, 0.52], max: [0.55, 0.3, 1] },
  { key: "kidney_right_back", min: [0.3, 0.46, 0.08], max: [0.44, 0.61, 0.45] },
  { key: "kidney_left_back", min: [0.56, 0.46, 0.08], max: [0.7, 0.61, 0.45] },
  { key: "buttock_right", min: [0.36, 0.23, 0], max: [0.49, 0.37, 0.42] },
  { key: "buttock_left", min: [0.51, 0.23, 0], max: [0.64, 0.37, 0.42] },
  { key: "neck_front", min: [0.44, 0.74, 0.58], max: [0.56, 0.87, 1] },
  { key: "neck_back", min: [0.44, 0.74, 0], max: [0.56, 0.87, 0.5] },
  { key: "shoulder_right", min: [0.2, 0.68, 0.2], max: [0.34, 0.82, 0.92] },
  { key: "shoulder_left", min: [0.66, 0.68, 0.2], max: [0.8, 0.82, 0.92] },
  { key: "upper_arm_right", min: [0.11, 0.54, 0.2], max: [0.24, 0.7, 0.92] },
  { key: "upper_arm_left", min: [0.76, 0.54, 0.2], max: [0.89, 0.7, 0.92] },
  { key: "lower_back", min: [0.36, 0.36, 0], max: [0.64, 0.55, 0.4] },
  { key: "thigh_right", min: [0.39, 0.28, 0.2], max: [0.49, 0.43, 0.92] },
  { key: "thigh_left", min: [0.51, 0.28, 0.2], max: [0.61, 0.43, 0.92] },
  { key: "knee_right", min: [0.4, 0.18, 0.28], max: [0.49, 0.31, 0.9] },
  { key: "knee_left", min: [0.51, 0.18, 0.28], max: [0.6, 0.31, 0.9] },
  { key: "calf_right", min: [0.41, 0.09, 0.14], max: [0.49, 0.22, 0.86] },
  { key: "calf_left", min: [0.51, 0.09, 0.14], max: [0.59, 0.22, 0.86] },
  { key: "elbow_right", min: [0.08, 0.47, 0.25], max: [0.19, 0.63, 0.9] },
  { key: "elbow_left", min: [0.81, 0.47, 0.25], max: [0.92, 0.63, 0.9] },
  { key: "fingers_right", min: [0, 0.16, 0.2], max: [0.13, 0.44, 1] },
  { key: "fingers_left", min: [0.87, 0.16, 0.2], max: [1, 0.44, 1] },
  { key: "heel_right", min: [0.41, 0, 0], max: [0.49, 0.1, 0.45] },
  { key: "heel_left", min: [0.51, 0, 0], max: [0.59, 0.1, 0.45] },
];

const bodyHotspots = [
  { key: "forehead", p: [0.5, 0.975, 0.86] },
  { key: "crown", p: [0.5, 0.995, 0.66] },
  { key: "temple_right", p: [0.34, 0.93, 0.8] },
  { key: "temple_left", p: [0.66, 0.93, 0.8] },
  { key: "occiput", p: [0.5, 0.93, 0.2] },
  { key: "brow_right", p: [0.41, 0.935, 0.84] },
  { key: "brow_left", p: [0.59, 0.935, 0.84] },
  { key: "eye_right", p: [0.41, 0.94, 0.85] },
  { key: "eye_left", p: [0.59, 0.94, 0.85] },
  { key: "ear_right", p: [0.31, 0.91, 0.79] },
  { key: "ear_left", p: [0.69, 0.91, 0.79] },
  { key: "nose", p: [0.5, 0.89, 0.92] },
  { key: "cheek_right", p: [0.4, 0.86, 0.88] },
  { key: "cheek_left", p: [0.6, 0.86, 0.88] },
  { key: "mouth", p: [0.5, 0.84, 0.88] },
  { key: "teeth", p: [0.5, 0.86, 0.85] },
  { key: "chin", p: [0.5, 0.79, 0.84] },
  { key: "throat", p: [0.5, 0.77, 0.78] },
  { key: "heart_zone", p: [0.61, 0.64, 0.7] },
  { key: "rib_back_right", p: [0.35, 0.62, 0.18] },
  { key: "rib_back_left", p: [0.65, 0.62, 0.18] },
  { key: "liver_zone", p: [0.36, 0.53, 0.68] },
  { key: "spleen_zone", p: [0.64, 0.53, 0.68] },
  { key: "stomach_zone", p: [0.5, 0.51, 0.68] },
  { key: "appendix_zone", p: [0.38, 0.39, 0.67] },
  { key: "lower_left_abd", p: [0.62, 0.39, 0.67] },
  { key: "pelvis_front", p: [0.5, 0.31, 0.72] },
  { key: "groin_right", p: [0.4, 0.28, 0.69] },
  { key: "groin_left", p: [0.6, 0.28, 0.69] },
  { key: "genital_zone", p: [0.5, 0.24, 0.74] },
  { key: "kidney_right_back", p: [0.36, 0.53, 0.24] },
  { key: "kidney_left_back", p: [0.64, 0.53, 0.24] },
  { key: "buttock_right", p: [0.44, 0.31, 0.2] },
  { key: "buttock_left", p: [0.56, 0.31, 0.2] },
  { key: "neck_front", p: [0.5, 0.81, 0.76] },
  { key: "neck_back", p: [0.5, 0.81, 0.2] },
  { key: "shoulder_right", p: [0.28, 0.76, 0.58] },
  { key: "shoulder_left", p: [0.72, 0.76, 0.58] },
  { key: "upper_arm_right", p: [0.18, 0.63, 0.56] },
  { key: "upper_arm_left", p: [0.82, 0.63, 0.56] },
  { key: "lower_back", p: [0.5, 0.46, 0.16] },
  { key: "thigh_right", p: [0.45, 0.35, 0.58] },
  { key: "thigh_left", p: [0.55, 0.35, 0.58] },
  { key: "knee_right", p: [0.45, 0.24, 0.58] },
  { key: "knee_left", p: [0.55, 0.24, 0.58] },
  { key: "calf_right", p: [0.45, 0.16, 0.5] },
  { key: "calf_left", p: [0.55, 0.16, 0.5] },
  { key: "elbow_right", p: [0.14, 0.56, 0.55] },
  { key: "elbow_left", p: [0.86, 0.56, 0.55] },
  { key: "fingers_right", p: [0.06, 0.28, 0.66] },
  { key: "fingers_left", p: [0.94, 0.28, 0.66] },
  { key: "heel_right", p: [0.45, 0.04, 0.18] },
  { key: "heel_left", p: [0.55, 0.04, 0.18] },
];

const entryScreen = document.querySelector("#entryScreen");
const appScreen = document.querySelector("#appScreen");
const helpScreen = document.querySelector("#helpScreen");
const entryForm = document.querySelector("#entryForm");
const entryFirstName = document.querySelector("#entryFirstName");
const entryLastName = document.querySelector("#entryLastName");
const birthYearInput = document.querySelector("#birthYearInput");
const entryGender = document.querySelector("#entryGender");
const canvas = document.querySelector("#scene");
const profileSummary = document.querySelector("#profileSummary");
const selectedPart = document.querySelector("#selectedPart");
const subpartBlock = document.querySelector("#subpartBlock");
const subpartTitle = document.querySelector("#subpartTitle");
const subpartActions = document.querySelector("#subpartActions");
const questionBlock = document.querySelector("#questionBlock");
const questionText = document.querySelector("#questionText");
const stepInfo = document.querySelector("#stepInfo");
const questionActions = questionBlock ? questionBlock.querySelector(".actions") : null;
const resultBlock = document.querySelector("#resultBlock");
const resultPatient = document.querySelector("#resultPatient");
const resultDiagnosis = document.querySelector("#resultDiagnosis");
const resultPossibilities = document.querySelector("#resultPossibilities");
const resultSpecialist = document.querySelector("#resultSpecialist");
const resultRoute = document.querySelector("#resultRoute");
const resultRisk = document.querySelector("#resultRisk");
const resultConfidence = document.querySelector("#resultConfidence");
const resultProfileImpact = document.querySelector("#resultProfileImpact");
const resultAdvice = document.querySelector("#resultAdvice");
const riskBadge = document.querySelector("#riskBadge");
const yesBtn = document.querySelector("#yesBtn");
const noBtn = document.querySelector("#noBtn");
const restartBtn = document.querySelector("#restartBtn");
const zoomInBtn = document.querySelector("#zoomInBtn");
const zoomOutBtn = document.querySelector("#zoomOutBtn");
const resetViewBtn = document.querySelector("#resetViewBtn");
const viewFrontBtn = document.querySelector("#viewFrontBtn");
const viewBackBtn = document.querySelector("#viewBackBtn");
const viewLeftBtn = document.querySelector("#viewLeftBtn");
const viewRightBtn = document.querySelector("#viewRightBtn");
const viewTopBtn = document.querySelector("#viewTopBtn");
const viewBottomBtn = document.querySelector("#viewBottomBtn");
const openHelpBtn = document.querySelector("#openHelpBtn");
const openDiagnosticBtn = document.querySelector("#openDiagnosticBtn");
const backToDiagnosticBtn = document.querySelector("#backToDiagnosticBtn");
const manualLabelBtn = document.querySelector("#manualLabelBtn");
const manualLabelBlock = document.querySelector("#manualLabelBlock");
const manualLabelTitle = document.querySelector("#manualLabelTitle");
const manualLabelCoord = document.querySelector("#manualLabelCoord");
const manualRegionSelect = document.querySelector("#manualRegionSelect");
const saveManualLabelBtn = document.querySelector("#saveManualLabelBtn");
const cancelManualLabelBtn = document.querySelector("#cancelManualLabelBtn");

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(0, 1.55, 3.8);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(0, 1, 0);
controls.minDistance = 0.25;
controls.maxDistance = 80;
controls.zoomSpeed = 2.2;
controls.rotateSpeed = 1.3;
controls.panSpeed = 1.1;
controls.minPolarAngle = 0.02;
controls.maxPolarAngle = Math.PI - 0.02;

scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.6));
const dir = new THREE.DirectionalLight(0xffffff, 1.8);
dir.position.set(2.3, 3.1, 2.5);
scene.add(dir);
const rim = new THREE.DirectionalLight(0x60a5fa, 0.65);
rim.position.set(-2.2, 2.1, -2.4);
scene.add(rim);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const loader = new GLTFLoader();

let bodyModel = null;
let bodyMeshes = [];
let bbox = null;
let fallbackFigure = null;
let currentModelGender = null;
let regionVoxelMap = [];
let coordinateTransform = { flipX: false, flipY: false, flipZ: false };
let poseProfile = {
  shoulderY: 0.8,
  chestY: 0.62,
  ribY: 0.56,
  abdomenY: 0.45,
  pelvisY: 0.33,
  groinY: 0.24,
  kneeY: 0.14,
  feetY: 0.06,
  armXBand: 0.78,
  legXBand: 0.56,
};
let manualLabelMode = false;
let pendingManualPoint = null;
let manualOverrides = [];
const manualOverrideStorageKey = "3d-medical-manual-overrides-v1";
const manualOverrideHardRadius = 0.06;
const manualOverrideSoftRadius = 0.14;

loadManualOverrides();
populateManualRegionSelect();

fallbackFigure = createFallbackFigure();
scene.add(fallbackFigure);

const diagnosisState = { selectedKey: null, selectedSubpart: null, questionIndex: 0, plan: null, answers: [] };
const patientProfile = { firstName: "", lastName: "", gender: "", age: null, birthYear: null, ready: false };
const groqState = {
  apiKey: "",
  active: false,
  awaiting: false,
  maxQuestions: 120,
  minConfidence: 0.7,
  questionCount: 0,
  history: [],
  regionKey: null,
  regionName: "",
  subpartLabel: "",
  currentOptions: [],
  lastQuestion: "",
  repeatCount: 0,
  focusCondition: "",
  selectedModel: "",
  modelCandidates: ["groq/compound", "groq/compound-mini", "openai/gpt-oss-20b", "llama-3.3-70b-versatile"],
};

selectedPart.textContent = "Gender tanlangandan keyin mos model yuklanadi.";
if (window.__appStatus) window.__appStatus("Kirish ma'lumotlarini kiriting, keyin model yuklanadi.");

function createFallbackFigure() {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xa7f3d0, roughness: 0.8, metalness: 0.1 });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), mat);
  head.position.set(0, 0.95, 0);
  group.add(head);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.7, 8, 16), mat);
  torso.position.set(0, 0.35, 0);
  group.add(torso);

  const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.45, 6, 12), mat);
  lArm.position.set(-0.33, 0.38, 0);
  lArm.rotation.z = Math.PI / 7;
  group.add(lArm);

  const rArm = lArm.clone();
  rArm.position.x = 0.33;
  rArm.rotation.z = -Math.PI / 7;
  group.add(rArm);

  const lLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.5, 6, 12), mat);
  lLeg.position.set(-0.12, -0.35, 0);
  group.add(lLeg);

  const rLeg = lLeg.clone();
  rLeg.position.x = 0.12;
  group.add(rLeg);

  group.position.y = -0.1;
  return group;
}

function getRegionLabel(regionKey) {
  const node = medicalKnowledgeBase[regionKey];
  return node ? node.name : regionKey;
}

function populateManualRegionSelect() {
  if (!manualRegionSelect) return;
  manualRegionSelect.innerHTML = "";
  for (const key of Object.keys(medicalKnowledgeBase)) {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = getRegionLabel(key);
    manualRegionSelect.appendChild(option);
  }
}

function loadManualOverrides() {
  try {
    const raw = localStorage.getItem(manualOverrideStorageKey);
    manualOverrides = raw ? JSON.parse(raw) : [];
  } catch {
    manualOverrides = [];
  }
}

function saveManualOverrides() {
  try {
    localStorage.setItem(manualOverrideStorageKey, JSON.stringify(manualOverrides));
  } catch {
    // ignore
  }
}

async function loadGroqApiKey() {
  try {
    const res = await fetch("./token.txt", { cache: "no-store" });
    if (!res.ok) return;
    groqState.apiKey = (await res.text()).trim();
  } catch {
    groqState.apiKey = "";
  }
}

function resetQuestionButtonsToDefault() {
  if (!questionActions || !yesBtn || !noBtn) return;
  questionActions.innerHTML = "";
  yesBtn.textContent = "Ha";
  noBtn.textContent = "Yo'q";
  yesBtn.className = "btn yes";
  noBtn.className = "btn no";
  questionActions.appendChild(yesBtn);
  questionActions.appendChild(noBtn);
}

function renderDynamicOptions(options) {
  if (!questionActions) return;
  questionActions.innerHTML = "";
  const validOptions = Array.isArray(options) ? options.filter(Boolean).slice(0, 4) : [];
  groqState.currentOptions = validOptions;

  validOptions.forEach((option, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `btn ${idx % 2 === 0 ? "yes" : "no"}`;
    btn.textContent = option;
    btn.addEventListener("click", () => answerDynamicOption(option));
    questionActions.appendChild(btn);
  });

  // Allow custom answer when none of the options fit user's situation.
  const customWrap = document.createElement("div");
  customWrap.style.display = "flex";
  customWrap.style.gap = "8px";
  customWrap.style.width = "100%";
  customWrap.style.marginTop = "8px";

  const customInput = document.createElement("input");
  customInput.type = "text";
  customInput.placeholder = "Boshqa variant: holatingizni yozing...";
  customInput.style.flex = "1";
  customInput.style.minWidth = "0";
  customInput.style.padding = "10px 12px";
  customInput.style.borderRadius = "10px";
  customInput.style.border = "1px solid rgba(255,255,255,0.25)";
  customInput.style.background = "rgba(15,23,42,0.4)";
  customInput.style.color = "#e2e8f0";

  const sendBtn = document.createElement("button");
  sendBtn.type = "button";
  sendBtn.className = "btn restart";
  sendBtn.textContent = "Yuborish";
  sendBtn.addEventListener("click", () => {
    const v = (customInput.value || "").trim();
    if (!v) return;
    answerDynamicOption(v);
  });

  customInput.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const v = (customInput.value || "").trim();
    if (!v) return;
    answerDynamicOption(v);
  });

  customWrap.appendChild(customInput);
  customWrap.appendChild(sendBtn);
  questionActions.appendChild(customWrap);
}

function normalizeGroqPayload(raw) {
  if (!raw || typeof raw !== "object") return null;
  const parsedConfidence = Number(raw.confidence);
  const normalizedConfidence = Number.isFinite(parsedConfidence) ? Math.max(0, Math.min(1, parsedConfidence)) : null;

  if (raw.type === "result") {
    return {
      ...raw,
      confidence: normalizedConfidence,
      focus_condition: raw.focus_condition || raw.focusCondition || "",
      profileImpact: raw.profile_impact || raw.profileImpact || "",
    };
  }
  if (raw.type === "question") {
    return {
      ...raw,
      confidence: normalizedConfidence,
      focus_condition: raw.focus_condition || raw.focusCondition || "",
    };
  }
  if (raw.diagnosis) {
    return {
      type: "result",
      diagnosis: raw.diagnosis,
      possibilities: raw.possibilities || raw.diagnosis,
      specialist: raw.specialist || "Terapevt",
      route: raw.route || "Poliklinika",
      risk: raw.risk || "O'rta",
      advice: raw.advice || "Shifokor ko'rigidan o'ting.",
      confidence: normalizedConfidence,
      focus_condition: raw.focus_condition || raw.focusCondition || "",
      profileImpact: raw.profile_impact || raw.profileImpact || "",
    };
  }
  if (raw.question) {
    return {
      type: "question",
      question: raw.question,
      options: Array.isArray(raw.options) ? raw.options : ["Ha", "Yo'q"],
      confidence: normalizedConfidence,
      focus_condition: raw.focus_condition || raw.focusCondition || "",
    };
  }
  return null;
}

function toJsonFromText(text) {
  try {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced && fenced[1]) {
      return JSON.parse(fenced[1]);
    }
    const match = text.match(/\{[\s\S]*\}/);
    return JSON.parse(match ? match[0] : text);
  } catch {
    return null;
  }
}

function parseGroqTextHeuristic(text) {
  if (!text || typeof text !== "string") return null;
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(/^[-*]\s+/, "").replace(/^\d+[\.)]\s+/, ""));

  let question = lines.find((l) => l.endsWith("?")) || "";
  let options = lines.filter((l) => /^(ha|yo'q|yes|no|mild|moderate|severe|none|unknown|[a-d]\b)/i.test(l));

  if (options.length < 2) {
    options = lines.filter((l) => l.length > 2 && l.length < 80 && l !== question).slice(0, 4);
  }

  if (!question && options.length > 0) {
    question = "Quyidagilardan mos javobni tanlang:";
  }

  if (question && options.length >= 2) {
    return {
      type: "question",
      question,
      options: options.slice(0, 4),
    };
  }

  const diagnosisHints = /(diagnosis|tashxis|likely|ehtimol|condition)/i;
  if (diagnosisHints.test(text)) {
    const concise = text.replace(/\s+/g, " ").trim();
    return {
      type: "result",
      diagnosis: concise.slice(0, 180),
      possibilities: concise.slice(0, 260),
      specialist: "Terapevt",
      route: "Poliklinika",
      risk: "O'rta",
      advice: "Shifokor ko'rigidan o'ting.",
    };
  }

  return null;
}

function parseGroqPayload(text) {
  const strict = normalizeGroqPayload(toJsonFromText(text));
  if (strict) return strict;
  return normalizeGroqPayload(parseGroqTextHeuristic(text));
}

async function requestJsonRepair(rawText) {
  const repairBody = {
    temperature: 0,
    max_tokens: 300,
    messages: [
      {
        role: "system",
        content:
          'Convert the user content into strict JSON only. Return either {"type":"question","question":"...","options":["...","..."],"focus_condition":"...","confidence":0.0} or {"type":"result","diagnosis":"...","possibilities":"...","specialist":"...","route":"...","risk":"Past|O\'rta|Yuqori|Shoshilinch","advice":"...","focus_condition":"...","confidence":0.0}. No markdown.',
      },
      { role: "user", content: rawText || "" },
    ],
  };

  const data = await callGroqWithModelFallback(repairBody);
  const repairedText = data?.choices?.[0]?.message?.content || "";
  return parseGroqPayload(repairedText);
}

async function readGroqErrorMessage(response) {
  try {
    const data = await response.json();
    return data?.error?.message || `HTTP ${response.status}`;
  } catch {
    return `HTTP ${response.status}`;
  }
}

function orderedModelList() {
  if (!groqState.selectedModel) return [...groqState.modelCandidates];
  const rest = groqState.modelCandidates.filter((m) => m !== groqState.selectedModel);
  return [groqState.selectedModel, ...rest];
}

async function callGroqWithModelFallback(baseBody) {
  let lastError = "Groq so'rov bajarilmadi";

  for (const model of orderedModelList()) {
    const reqBody = { ...baseBody, model };
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqState.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(reqBody),
    });

    if (response.ok) {
      if (groqState.selectedModel !== model && window.__appStatus) {
        window.__appStatus(`Groq model tanlandi: ${model}`);
      }
      groqState.selectedModel = model;
      return await response.json();
    }

    const message = await readGroqErrorMessage(response);
    lastError = `${model}: ${message}`;

    // Try next model for permission/not-found/rate-limit/service issues.
    if ([403, 404, 429, 500, 502, 503].includes(response.status)) {
      continue;
    }

    // For other statuses (e.g. 401), fail fast.
    throw new Error(lastError);
  }

  throw new Error(lastError);
}

function fallbackToStaticAssessment(regionKey, subpart, n) {
  groqState.active = false;
  diagnosisState.selectedSubpart = subpart;
  diagnosisState.questionIndex = 0;
  diagnosisState.plan = buildPlan(regionKey, subpart, patientProfile);
  diagnosisState.answers = new Array(diagnosisState.plan.questions.length).fill(false);
  selectedPart.textContent = `Tanlangan qism: ${getRegionLabel(regionKey)}${subpart ? ` -> ${subpart.label}` : ""} (${formatCoord(n)}).`;
  resetQuestionButtonsToDefault();
  renderQuestion();
}

async function askGroqNext() {
  if (!groqState.active || groqState.awaiting) return;
  if (!groqState.apiKey) {
    if (window.__appStatus) window.__appStatus("token.txt topilmadi. Statik savol rejimiga o'tildi.");
    fallbackToStaticAssessment(diagnosisState.selectedKey, diagnosisState.selectedSubpart, { x: 0.5, y: 0.5, z: 0.5 });
    return;
  }

  groqState.awaiting = true;
  if (window.__appStatus) window.__appStatus("Groq orqali savol tayyorlanmoqda...");

  try {
    const antiRepeatHint = groqState.repeatCount >= 1
      ? `IMPORTANT: Your previous question repeated. Ask a different discriminative question and do not reuse same wording. Last question: "${groqState.lastQuestion}"`
      : "";

    const prompt = `You are a medical triage assistant. Continue this session and output ONLY JSON.
Patient: ${patientLabel(patientProfile)}
Selected body region: ${groqState.regionName}
Selected structure: ${groqState.subpartLabel || "Aniqlanmagan"}
Question count so far: ${groqState.questionCount}
Current primary working condition: ${groqState.focusCondition || "Not selected yet"}
${antiRepeatHint}

If enough info, output:
{"type":"result","diagnosis":"...","possibilities":"...","specialist":"...","route":"...","risk":"Past|O'rta|Yuqori|Shoshilinch","advice":"...","focus_condition":"...","confidence":0.0,"profile_impact":"How age/gender affected reasoning"}

If more info needed, output:
{"type":"question","question":"...","options":["...","...","..."],"focus_condition":"...","confidence":0.0}

Rules:
- Pick ONE primary working condition and keep narrowing on it with sequential, logical questions.
- Do not jump between unrelated diseases unless new evidence strongly contradicts current condition.
- Each next question must be the most discriminative symptom for the current working condition.
- Tailor questions to patient's age and gender whenever medically relevant.
- Ask a NEW question each turn; do not repeat the same question wording.
- Keep options short, practical, and mutually exclusive.
- If user's answer does not match options, incorporate their free-text answer.
- Return result only when symptoms are sufficiently clear and confidence is high (>= ${groqState.minConfidence}), or when urgent red flags are present.`;

    const body = {
      temperature: 0.4,
      max_tokens: 700,
      messages: [
        { role: "system", content: prompt },
        ...groqState.history,
      ],
    };

    const data = await callGroqWithModelFallback(body);
    const text = data?.choices?.[0]?.message?.content || "";
    let parsed = parseGroqPayload(text);

    if (!parsed) {
      parsed = await requestJsonRepair(text);
    }
    if (!parsed) throw new Error("Groq javobi JSON emas va tiklab bo'lmadi");

    if (parsed.type === "result") {
      const parsedConfidence = Number(parsed.confidence);
      const riskValue = String(parsed.risk || "").toLowerCase();
      const isUrgent = riskValue.includes("shoshilinch");

      if (Number.isFinite(parsedConfidence) && parsedConfidence < groqState.minConfidence && !isUrgent) {
        if (window.__appStatus) {
          window.__appStatus(
            `Ishonchlilik ${Math.round(parsedConfidence * 100)}%. Aniqlik uchun qo'shimcha savol berilmoqda...`
          );
        }
        groqState.history.push({
          role: "assistant",
          content: JSON.stringify({
            type: "feedback",
            message: `Current confidence is ${parsedConfidence}. Ask one more highly discriminative follow-up question for the same focus condition before giving final result.`,
          }),
        });
        groqState.awaiting = false;
        await askGroqNext();
        return;
      }

      if (parsed.focus_condition) groqState.focusCondition = String(parsed.focus_condition);
      const result = applyProfileAdjustments(
        {
          diagnosis: parsed.diagnosis || "Aniqlanmagan holat",
          possibilities: parsed.possibilities || parsed.diagnosis || "Aniqlanmagan",
          specialist: parsed.specialist || "Terapevt",
          route: parsed.route || "Poliklinika",
          risk: parsed.risk || "O'rta",
          advice: parsed.advice || "Shifokor ko'rigidan o'ting.",
          patient: patientLabel(patientProfile),
        },
        patientProfile,
        diagnosisState.selectedKey
      );
      groqState.active = false;
      resetQuestionButtonsToDefault();
      renderResult(result);
      if (window.__appStatus) window.__appStatus("Groq diagnostika sessiyasi yakunlandi.");
      return;
    }

    const nextQuestion = (parsed.question || "Qo'shimcha ma'lumot kerak.").trim();
    if (parsed.focus_condition) {
      groqState.focusCondition = String(parsed.focus_condition);
    }
    if (groqState.lastQuestion && nextQuestion.toLowerCase() === groqState.lastQuestion.toLowerCase()) {
      groqState.repeatCount += 1;
    } else {
      groqState.repeatCount = 0;
    }
    groqState.lastQuestion = nextQuestion;

    // Safety only: prevent infinite loops in extreme failure cases.
    if (groqState.questionCount >= groqState.maxQuestions) {
      throw new Error("Savollar juda ko'p davom etdi, iltimos qayta urinib ko'ring");
    }

    groqState.questionCount += 1;
    stepInfo.textContent = `Savol ${groqState.questionCount}`;
    questionText.textContent = nextQuestion;
    renderDynamicOptions(parsed.options || ["Ha", "Yo'q"]);
    groqState.history.push({
      role: "assistant",
      content: JSON.stringify({
        type: "question",
        question: nextQuestion,
        options: parsed.options || ["Ha", "Yo'q"],
      }),
    });
    questionBlock.classList.remove("hidden");
    resultBlock.classList.add("hidden");
    if (window.__appStatus) window.__appStatus("Dinamik savol tayyor.");
  } catch (error) {
    console.error(error);
    if (window.__appStatus) window.__appStatus(`Groq xatosi: ${error.message}. Statik rejimga o'tildi.`);
    fallbackToStaticAssessment(diagnosisState.selectedKey, diagnosisState.selectedSubpart, { x: 0.5, y: 0.5, z: 0.5 });
  } finally {
    groqState.awaiting = false;
  }
}

function beginDynamicAssessment(regionKey, subpart, n) {
  diagnosisState.selectedSubpart = subpart || null;
  diagnosisState.questionIndex = 0;
  diagnosisState.plan = null;
  diagnosisState.answers = [];

  groqState.active = true;
  groqState.awaiting = false;
  groqState.questionCount = 0;
  groqState.history = [];
  groqState.regionKey = regionKey;
  groqState.regionName = getRegionLabel(regionKey);
  groqState.subpartLabel = subpart?.label || "";
  groqState.currentOptions = [];
  groqState.lastQuestion = "";
  groqState.repeatCount = 0;
  groqState.focusCondition = "";

  const openSummary = [
    `Boshlang'ich simptom hududi: ${groqState.regionName}`,
    subpart ? `Aniq tuzilma: ${subpart.label}` : "Aniq tuzilma: tanlanmagan",
    `Bemor profili: ${patientLabel(patientProfile)}`,
  ].join("\n");
  groqState.history.push({ role: "user", content: openSummary });

  selectedPart.textContent = `Tanlangan qism: ${groqState.regionName}${subpart ? ` -> ${subpart.label}` : ""} (${formatCoord(n)}).`;
  subpartBlock.classList.add("hidden");
  resultBlock.classList.add("hidden");
  questionBlock.classList.remove("hidden");
  questionText.textContent = "Savol yuklanmoqda...";
  stepInfo.textContent = "Savol tayyorlanmoqda";
  renderDynamicOptions(["Yuklanmoqda..."]);
  askGroqNext();
}

function answerDynamicOption(optionText) {
  if (!groqState.active) return;
  const currentQuestionText = (questionText?.textContent || "").trim();
  const payload = currentQuestionText ? `Savol: ${currentQuestionText}\nJavob: ${optionText}` : optionText;
  groqState.history.push({ role: "user", content: payload });
  askGroqNext();
}

function addManualOverride(point, regionKey) {
  manualOverrides.push({
    key: regionKey,
    p: [point.x, point.y, point.z],
    gender: patientProfile.gender || null,
    modelGender: currentModelGender || null,
    t: Date.now(),
  });
  saveManualOverrides();
}

function getRelevantManualOverrides() {
  return manualOverrides.filter((item) => {
    if (item.modelGender && currentModelGender && item.modelGender !== currentModelGender) return false;
    if (item.gender && patientProfile.gender && item.gender !== patientProfile.gender) return false;
    return true;
  });
}

function detectManualOverride(n) {
  const relevant = getRelevantManualOverrides();
  if (relevant.length === 0) return null;

  let best = null;
  let bestDist = Infinity;
  const voteByKey = new Map();
  const centroidByKey = new Map();

  for (const item of relevant) {
    const dx = n.x - item.p[0];
    const dy = n.y - item.p[1];
    const dz = n.z - item.p[2];
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (d < bestDist) {
      bestDist = d;
      best = item;
    }

    if (d <= manualOverrideSoftRadius) {
      const weight = Math.pow(Math.max(0, manualOverrideSoftRadius - d), 2);
      voteByKey.set(item.key, (voteByKey.get(item.key) || 0) + weight);
    }

    if (!centroidByKey.has(item.key)) {
      centroidByKey.set(item.key, { count: 0, x: 0, y: 0, z: 0 });
    }
    const c = centroidByKey.get(item.key);
    c.count += 1;
    c.x += item.p[0];
    c.y += item.p[1];
    c.z += item.p[2];
  }

  // Strict nearest point match.
  if (bestDist <= manualOverrideHardRadius) return best?.key || null;

  // Soft voting from nearby points for tolerant clicks.
  if (voteByKey.size > 0) {
    let firstKey = null;
    let firstScore = -Infinity;
    let secondScore = -Infinity;
    for (const [key, score] of voteByKey.entries()) {
      if (score > firstScore) {
        secondScore = firstScore;
        firstScore = score;
        firstKey = key;
      } else if (score > secondScore) {
        secondScore = score;
      }
    }
    if (firstKey && firstScore > 0 && firstScore >= secondScore * 1.14) return firstKey;
  }

  // Region centroid snap: more labeled points for one region => wider trusted area.
  let centroidBestKey = null;
  let centroidBestDist = Infinity;
  for (const [key, c] of centroidByKey.entries()) {
    const cx = c.x / c.count;
    const cy = c.y / c.count;
    const cz = c.z / c.count;
    const dx = n.x - cx;
    const dy = n.y - cy;
    const dz = n.z - cz;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const adaptiveRadius = Math.min(0.16, 0.075 + c.count * 0.012);
    if (d <= adaptiveRadius && d < centroidBestDist) {
      centroidBestDist = d;
      centroidBestKey = key;
    }
  }

  return centroidBestKey;
}

function openManualLabelEditor(point) {
  pendingManualPoint = point.clone();
  if (manualLabelCoord) manualLabelCoord.textContent = `Bosilgan nuqta: ${formatCoord(point)}.`;
  if (manualLabelBlock) manualLabelBlock.classList.remove("hidden");
  if (manualRegionSelect) manualRegionSelect.value = manualRegionSelect.value || "eye_right";
}

function closeManualLabelEditor() {
  pendingManualPoint = null;
  manualLabelMode = false;
  if (manualLabelBlock) manualLabelBlock.classList.add("hidden");
}

function setManualLabelMode(enabled) {
  manualLabelMode = enabled;
  pendingManualPoint = null;
  if (manualLabelBlock) manualLabelBlock.classList.add("hidden");
  if (window.__appStatus) window.__appStatus(enabled ? "Qo'lda belgilash rejimi yoqildi." : "Qo'lda belgilash rejimi o'chirildi.");
  if (enabled && selectedPart) selectedPart.textContent = "Qoldda belgilash: modelda kerakli nuqtani bosing.";
}

function formatCoord(v) {
  return `x:${v.x.toFixed(3)}, y:${v.y.toFixed(3)}, z:${v.z.toFixed(3)}`;
}

function normalizePoint(worldPoint) {
  if (!bbox) return null;
  const size = new THREE.Vector3();
  bbox.getSize(size);
  if (size.x <= 0 || size.y <= 0 || size.z <= 0) return null;
  const n = new THREE.Vector3(
    (worldPoint.x - bbox.min.x) / size.x,
    (worldPoint.y - bbox.min.y) / size.y,
    (worldPoint.z - bbox.min.z) / size.z
  );

  if (coordinateTransform.flipX) n.x = 1 - n.x;
  if (coordinateTransform.flipY) n.y = 1 - n.y;
  if (coordinateTransform.flipZ) n.z = 1 - n.z;
  return n;
}

function estimateCoordinateTransform(model) {
  const sample = [];
  model.updateWorldMatrix(true, true);

  for (const mesh of bodyMeshes) {
    if (!mesh.geometry || !mesh.geometry.attributes || !mesh.geometry.attributes.position) continue;
    const pos = mesh.geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 1200));
    for (let i = 0; i < pos.count; i += step) {
      const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(mesh.matrixWorld);
      sample.push(v);
    }
  }

  if (sample.length < 20) {
    coordinateTransform = { flipX: false, flipY: false, flipZ: false };
    return;
  }

  const box = new THREE.Box3().setFromPoints(sample);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const yTop = box.max.y - size.y * 0.14;
  const yBottom = box.min.y + size.y * 0.14;
  const top = [];
  const bottom = [];
  for (const v of sample) {
    if (v.y >= yTop) top.push(v);
    if (v.y <= yBottom) bottom.push(v);
  }

  const avgAbsX = (arr) => {
    if (arr.length === 0) return 0;
    let sum = 0;
    for (const v of arr) sum += Math.abs(v.x - center.x);
    return sum / arr.length;
  };

  const topAbsX = avgAbsX(top);
  const bottomAbsX = avgAbsX(bottom);

  // Keep the first loaded pose as the authority for this project.
  // The current male/female assets are already upright, so Y-flip is disabled
  // to avoid chest/head being inverted into pelvis/genital zones.
  const flipY = false;
  coordinateTransform = { flipX: false, flipY, flipZ: false };
}

function quantile(values, q) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.max(0, Math.min(sorted.length - 1, Math.round((sorted.length - 1) * q)));
  return sorted[idx];
}

function buildPoseProfile() {
  const points = [];
  for (const mesh of bodyMeshes) {
    if (!mesh.geometry || !mesh.geometry.attributes || !mesh.geometry.attributes.position) continue;
    const pos = mesh.geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 900));
    for (let i = 0; i < pos.count; i += step) {
      const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(mesh.matrixWorld);
      const n = normalizePoint(v);
      if (n) points.push(n);
    }
  }

  if (points.length < 30) return;

  const ys = points.map((p) => p.y);
  const xs = points.map((p) => p.x);

  poseProfile = {
    shoulderY: quantile(ys, 0.82),
    chestY: quantile(ys, 0.68),
    ribY: quantile(ys, 0.6),
    abdomenY: quantile(ys, 0.48),
    pelvisY: quantile(ys, 0.34),
    groinY: quantile(ys, 0.24),
    kneeY: quantile(ys, 0.13),
    feetY: quantile(ys, 0.05),
    armXBand: Math.max(0.68, quantile(xs, 0.92)),
    legXBand: Math.max(0.5, quantile(xs, 0.82)),
  };
}

function isInsideBox(n, segment) {
  const [minX, minY, minZ] = segment.min;
  const [maxX, maxY, maxZ] = segment.max;
  return n.x >= minX && n.x <= maxX && n.y >= minY && n.y <= maxY && n.z >= minZ && n.z <= maxZ;
}

function axisDistance(v, min, max) {
  if (v < min) return min - v;
  if (v > max) return v - max;
  return 0;
}

function scoreRegionForPoint(n, regionKey) {
  const region = bodyRegionBoxes.find((r) => r.key === regionKey);
  if (!region) return Infinity;

  const dx = axisDistance(n.x, region.min[0], region.max[0]);
  const dy = axisDistance(n.y, region.min[1], region.max[1]);
  const dz = axisDistance(n.z, region.min[2], region.max[2]);
  let score = dx * dx + dy * dy + dz * dz;

  if (isInsideBox(n, region)) score -= 0.025;

  const spot = bodyHotspots.find((s) => s.key === regionKey);
  if (spot) {
    const sx = n.x - spot.p[0];
    const sy = n.y - spot.p[1];
    const sz = n.z - spot.p[2];
    score += (sx * sx + sy * sy + sz * sz) * 0.22;
  }

  // Anatomical sanity penalties to avoid impossible mappings.
  if (n.y > 0.52 && ["genital_zone", "groin_right", "groin_left", "pelvis_front", "knee_right", "knee_left", "heel_right", "heel_left"].includes(regionKey)) {
    score += 0.18;
  }
  if (n.y < 0.36 && ["forehead", "brow_right", "brow_left", "eye_right", "eye_left", "nose", "ear_right", "ear_left", "throat", "heart_zone"].includes(regionKey)) {
    score += 0.18;
  }

  // Reduce lower-limb confusion (thigh/knee/calf/heel) by enforcing vertical bands.
  if (["thigh_right", "thigh_left"].includes(regionKey) && (n.y < 0.26 || n.y > 0.48)) {
    score += 0.16;
  }
  if (["knee_right", "knee_left"].includes(regionKey) && (n.y < 0.15 || n.y > 0.34)) {
    score += 0.16;
  }
  if (["calf_right", "calf_left"].includes(regionKey) && (n.y < 0.08 || n.y > 0.24)) {
    score += 0.16;
  }
  if (["heel_right", "heel_left"].includes(regionKey) && n.y > 0.13) {
    score += 0.18;
  }

  if (regionKey.endsWith("_right") && n.x > 0.54) score += 0.08;
  if (regionKey.endsWith("_left") && n.x < 0.46) score += 0.08;

  return score;
}

function clampRegionByAnatomy(n, regionKey) {
  if (!regionKey) return null;

  if (n.y > 0.58 && ["genital_zone", "groin_right", "groin_left", "pelvis_front", "knee_right", "knee_left", "calf_right", "calf_left", "heel_right", "heel_left"].includes(regionKey)) {
    if (n.y > 0.74) return "throat";
    return "heart_zone";
  }

  if (n.y < 0.3 && ["forehead", "brow_right", "brow_left", "eye_right", "eye_left", "nose", "ear_right", "ear_left", "throat", "heart_zone"].includes(regionKey)) {
    if (n.y < 0.12) return n.x >= 0.5 ? "heel_left" : "heel_right";
    if (n.y < 0.22) return n.x >= 0.5 ? "calf_left" : "calf_right";
    if (n.y < 0.3) return n.x >= 0.5 ? "knee_left" : "knee_right";
    return "pelvis_front";
  }

  return regionKey;
}

function buildRegionVoxelMap() {
  const cells = [];
  for (const region of bodyRegionBoxes) {
    const sx = region.max[0] - region.min[0];
    const sy = region.max[1] - region.min[1];
    const sz = region.max[2] - region.min[2];
    const volume = Math.max(0.0001, sx * sy * sz);

    // Smaller regions get denser splits so fine areas (eye, elbow, groin) are easier to hit.
    const density = volume < 0.004 ? 6 : volume < 0.01 ? 5 : 4;
    const nx = Math.max(2, Math.round(density * Math.max(0.7, sx / Math.max(sy, sz, 0.001))));
    const ny = Math.max(2, Math.round(density * Math.max(0.7, sy / Math.max(sx, sz, 0.001))));
    const nz = Math.max(2, Math.round(density * Math.max(0.7, sz / Math.max(sx, sy, 0.001))));

    for (let ix = 0; ix < nx; ix += 1) {
      for (let iy = 0; iy < ny; iy += 1) {
        for (let iz = 0; iz < nz; iz += 1) {
          const cx = region.min[0] + ((ix + 0.5) / nx) * sx;
          const cy = region.min[1] + ((iy + 0.5) / ny) * sy;
          const cz = region.min[2] + ((iz + 0.5) / nz) * sz;
          cells.push({ key: region.key, c: [cx, cy, cz], volume });
        }
      }
    }
  }
  regionVoxelMap = cells;
}

function detectByVoxelMap(n) {
  if (!regionVoxelMap || regionVoxelMap.length === 0) return null;
  let bestKey = null;
  let bestDist = Infinity;
  let bestVolume = Infinity;

  for (const cell of regionVoxelMap) {
    const dx = n.x - cell.c[0];
    const dy = n.y - cell.c[1];
    const dz = n.z - cell.c[2];
    const d = dx * dx + dy * dy + dz * dz;

    if (d < bestDist || (Math.abs(d - bestDist) < 1e-8 && cell.volume < bestVolume)) {
      bestDist = d;
      bestVolume = cell.volume;
      bestKey = cell.key;
    }
  }

  // sqrt(0.03) ~= 0.173 normalized distance tolerance.
  return bestDist <= 0.03 ? bestKey : null;
}

function detectBodyPartVariant(n) {
  const matches = bodyRegionBoxes.filter((region) => isInsideBox(n, region));
  if (matches.length > 0) {
    matches.sort((a, b) => {
      const av = (a.max[0] - a.min[0]) * (a.max[1] - a.min[1]) * (a.max[2] - a.min[2]);
      const bv = (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]);
      return av - bv;
    });
    const bestKey = clampRegionByAnatomy(n, matches[0].key);
    if (bestKey === "heart_zone" && n.y > 0.73) return "throat";
    if (bestKey === "throat" && n.y < 0.7) return "heart_zone";
    if (bestKey === "pelvis_front" && n.z < 0.45) return n.x < 0.5 ? "buttock_right" : "buttock_left";
    if (bestKey === "lower_back" && n.y < 0.38 && n.z < 0.45) return n.x < 0.5 ? "buttock_right" : "buttock_left";
    return bestKey;
  }

  const voxelKey = clampRegionByAnatomy(n, detectByVoxelMap(n));
  if (voxelKey) return voxelKey;

  let nearest = null;
  let nearestDist = Infinity;
  for (const spot of bodyHotspots) {
    const dx = n.x - spot.p[0];
    const dy = n.y - spot.p[1];
    const dz = n.z - spot.p[2];
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = spot.key;
    }
  }

  if (nearestDist > 0.08) return clampRegionByAnatomy(n, detectByAnatomicalGrid(n));

  let nearestKey = clampRegionByAnatomy(n, nearest);
  if (nearestKey === "heart_zone" && n.y > 0.73) nearestKey = "throat";
  if (nearestKey === "throat" && n.y < 0.7) nearestKey = "heart_zone";
  if (nearestKey === "pelvis_front" && n.z < 0.45) nearestKey = n.x < 0.5 ? "buttock_right" : "buttock_left";
  return nearestKey || clampRegionByAnatomy(n, detectByAnatomicalGrid(n));
}

function detectBodyPartAuto(n) {
  if (!n) return null;

  const candidateA = detectBodyPartVariant(n);
  const scoreA = candidateA ? scoreRegionForPoint(n, candidateA) : Infinity;

  const flippedY = new THREE.Vector3(n.x, 1 - n.y, n.z);
  const candidateB = detectBodyPartVariant(flippedY);
  const scoreB = candidateB ? scoreRegionForPoint(flippedY, candidateB) : Infinity;

  // Choose the variant with better anatomical score; this auto-fixes hidden Y inversion mistakes.
  if (scoreB + 0.012 < scoreA) {
    return candidateB;
  }

  return candidateA;
}

function detectBodyPartWithTolerance(n) {
  if (!n) return null;

  const offsets = [
    [0, 0, 0],
    [0.016, 0, 0],
    [-0.016, 0, 0],
    [0, 0.016, 0],
    [0, -0.016, 0],
    [0, 0, 0.016],
    [0, 0, -0.016],
    [0.026, 0.01, 0],
    [-0.026, 0.01, 0],
    [0.026, -0.01, 0],
    [-0.026, -0.01, 0],
  ];

  const regionStats = new Map();

  for (const [ox, oy, oz] of offsets) {
    const sample = new THREE.Vector3(
      THREE.MathUtils.clamp(n.x + ox, 0, 1),
      THREE.MathUtils.clamp(n.y + oy, 0, 1),
      THREE.MathUtils.clamp(n.z + oz, 0, 1)
    );

    const key = detectBodyPartAuto(sample);
    if (!key) continue;

    const score = scoreRegionForPoint(sample, key);
    const dist = Math.sqrt(ox * ox + oy * oy + oz * oz);
    const weight = 1 / (1 + dist * 30);

    if (!regionStats.has(key)) {
      regionStats.set(key, { weightSum: 0, weightedScoreSum: 0, hits: 0 });
    }

    const stats = regionStats.get(key);
    stats.weightSum += weight;
    stats.weightedScoreSum += score * weight;
    stats.hits += 1;
  }

  if (regionStats.size === 0) return detectBodyPartAuto(n);

  let bestKey = null;
  let bestWeight = -Infinity;
  let bestAvgScore = Infinity;

  for (const [key, stats] of regionStats.entries()) {
    const avgScore = stats.weightedScoreSum / Math.max(1e-6, stats.weightSum);
    const stableWeight = stats.weightSum + stats.hits * 0.08;

    if (stableWeight > bestWeight + 1e-6 || (Math.abs(stableWeight - bestWeight) <= 1e-6 && avgScore < bestAvgScore)) {
      bestKey = key;
      bestWeight = stableWeight;
      bestAvgScore = avgScore;
    }
  }

  return bestKey || detectBodyPartAuto(n);
}

function detectBodyPart(n) {
  const manualKey = detectManualOverride(n);
  if (manualKey) return manualKey;
  return detectBodyPartWithTolerance(n);
}

function detectByAnatomicalGrid(n) {
  const front = n.z >= 0.5;
  const leftSide = n.x >= 0.5;
  const shoulderY = poseProfile.shoulderY || 0.82;
  const chestY = poseProfile.chestY || 0.62;
  const ribY = poseProfile.ribY || 0.56;
  const abdomenY = poseProfile.abdomenY || 0.45;
  const pelvisY = poseProfile.pelvisY || 0.33;
  const groinY = poseProfile.groinY || 0.24;
  const kneeY = poseProfile.kneeY || 0.14;
  const feetY = poseProfile.feetY || 0.06;
  const armXBand = poseProfile.armXBand || 0.78;

  // Side extremities: prioritize shoulder, upper arm, elbow and hand before trunk mapping.
  if (n.x <= (1 - armXBand) || n.x >= armXBand) {
    if (n.y >= shoulderY - 0.02 && n.y <= shoulderY + 0.08) return leftSide ? "shoulder_left" : "shoulder_right";
    if (n.y >= shoulderY - 0.18 && n.y < shoulderY - 0.02) return leftSide ? "upper_arm_left" : "upper_arm_right";
    if (n.y >= shoulderY - 0.3 && n.y < shoulderY - 0.18) return leftSide ? "elbow_left" : "elbow_right";
    if (n.y >= shoulderY - 0.5 && n.y < shoulderY - 0.3) return leftSide ? "fingers_left" : "fingers_right";
  }

  // Lower extremities around center-to-side bands.
  if (n.y >= feetY + 0.04 && n.y < kneeY + 0.1) {
    if (n.x > 0.56) return "knee_left";
    if (n.x < 0.44) return "knee_right";
  }

  if (!front && n.y >= 0.9) return "occiput";
  if (n.y >= 0.98) return "crown";
  if (n.y >= 0.93) {
    if (n.x > 0.62) return "temple_left";
    if (n.x < 0.38) return "temple_right";
    return "forehead";
  }
  if (n.y >= 0.92) return leftSide ? "brow_left" : "brow_right";
  if (n.y >= 0.88) {
    if (n.x > 0.62) return "ear_left";
    if (n.x < 0.38) return "ear_right";
    if (n.x > 0.54 && n.x < 0.62) return "eye_left";
    if (n.x < 0.46 && n.x > 0.38) return "eye_right";
    return "nose";
  }
  if (n.y >= 0.82) {
    if (n.x > 0.58) return "cheek_left";
    if (n.x < 0.42) return "cheek_right";
    return "mouth";
  }
  if (n.y >= shoulderY) return front ? "throat" : "neck_back";
  if (n.y >= shoulderY - 0.06 && front) {
    if (n.x > 0.63) return "shoulder_left";
    if (n.x < 0.37) return "shoulder_right";
  }
  if (n.y >= 0.54 && !front) {
    if (n.x > 0.58) return "rib_back_left";
    if (n.x < 0.42) return "rib_back_right";
  }
  if (n.y >= chestY) return front ? "heart_zone" : "lower_back";
  if (n.y >= ribY) {
    if (!front) return n.x >= 0.5 ? "kidney_left_back" : "kidney_right_back";
    if (n.x > 0.58) return "spleen_zone";
    if (n.x < 0.42) return "liver_zone";
    return "stomach_zone";
  }
  if (n.y >= abdomenY) {
    if (!front) return n.x >= 0.5 ? "buttock_left" : "buttock_right";
    if (n.x > 0.58) return "lower_left_abd";
    if (n.x < 0.42) return "appendix_zone";
    return "pelvis_front";
  }
  if (n.y >= pelvisY) {
    if (!front) return n.x >= 0.5 ? "buttock_left" : "buttock_right";
    if (n.x > 0.58) return "groin_left";
    if (n.x < 0.42) return "groin_right";
    return "genital_zone";
  }
  if (n.y >= kneeY + 0.1) return leftSide ? "thigh_left" : "thigh_right";
  if (n.y >= kneeY) return leftSide ? "knee_left" : "knee_right";
  if (n.y >= feetY + 0.04) return leftSide ? "calf_left" : "calf_right";
  return leftSide ? "heel_left" : "heel_right";
}

function inferNormalizedFromScreen(pointerX, pointerY) {
  const n = new THREE.Vector3((pointerX + 1) / 2, (1 - pointerY) / 2, 0.5);
  const camDir = new THREE.Vector3();
  camera.getWorldDirection(camDir);

  if (Math.abs(camDir.z) >= Math.abs(camDir.x)) {
    n.z = camDir.z < 0 ? 0.86 : 0.14;
  } else {
    // Side view: push x toward visible side and keep z centered.
    n.x = camDir.x > 0 ? 0.82 : 0.18;
    n.z = 0.5;
  }

  if (Math.abs(camDir.y) > 0.6) {
    n.y = camDir.y > 0 ? 0.15 : 0.9;
  }

  if (coordinateTransform.flipX) n.x = 1 - n.x;
  if (coordinateTransform.flipY) n.y = 1 - n.y;
  if (coordinateTransform.flipZ) n.z = 1 - n.z;

  return n;
}

function moveCameraTo(direction) {
  const toCam = new THREE.Vector3().subVectors(camera.position, controls.target);
  const dist = Math.max(controls.minDistance * 1.4, Math.min(controls.maxDistance * 0.35, toCam.length() || 3));
  const dir = direction.clone().normalize().multiplyScalar(dist);
  camera.position.copy(controls.target).add(dir);
  camera.updateProjectionMatrix();
  controls.update();
}

function resetResultUI() {
  resultBlock.classList.add("hidden");
  riskBadge.textContent = "Kutilmoqda";
  riskBadge.style.background = "rgba(255,255,255,0.1)";
}

function riskToLevel(risk) {
  const order = ["Past", "O'rta", "Yuqori", "Shoshilinch"];
  return order.indexOf(risk);
}

function raiseRisk(risk) {
  const order = ["Past", "O'rta", "Yuqori", "Shoshilinch"];
  const idx = riskToLevel(risk);
  if (idx < 0) return risk;
  return order[Math.min(order.length - 1, idx + 1)];
}

function patientLabel(profile) {
  const g = profile.gender === "male" ? "erkak" : "ayol";
  return `${profile.firstName} ${profile.lastName}, ${profile.age} yosh, ${g}`;
}

function populateBirthYears() {
  if (!birthYearInput) return;
  const currentYear = new Date().getFullYear();
  birthYearInput.min = "1";
  birthYearInput.max = String(currentYear);
  birthYearInput.placeholder = `Masalan: 22 yoki ${currentYear - 20}`;
  birthYearInput.value = "";
}

function showMainApp() {
  if (entryScreen) entryScreen.classList.add("hidden-screen");
  if (appScreen) appScreen.classList.remove("hidden-screen");
  if (helpScreen) helpScreen.classList.add("hidden-screen");
  fitRenderer();
}

function showHelpPage() {
  if (appScreen) appScreen.classList.add("hidden-screen");
  if (helpScreen) helpScreen.classList.remove("hidden-screen");
}

function showDiagnosticPage() {
  if (helpScreen) helpScreen.classList.add("hidden-screen");
  if (appScreen) appScreen.classList.remove("hidden-screen");
  fitRenderer();
}

function applyProfileAdjustments(baseResult, profile, regionKey) {
  let specialist = baseResult.specialist;
  let route = baseResult.route;
  let risk = baseResult.risk;
  let advice = baseResult.advice;
  const notes = [];
  const modelProfileImpact = (baseResult.profileImpact || "").trim();
  if (modelProfileImpact) notes.push(modelProfileImpact);

  const highAgeSensitiveRegions = [
    "heart_zone",
    "liver_zone",
    "spleen_zone",
    "stomach_zone",
    "appendix_zone",
    "lower_left_abd",
    "kidney_right_back",
    "kidney_left_back",
  ];

  if (profile.age >= 60 && highAgeSensitiveRegions.includes(regionKey)) {
    risk = raiseRisk(risk);
    notes.push("60+ yoshda asorat xavfi yuqoriroq bo'lishi mumkin.");
    advice += " Yoshi katta bemorlarda kechiktirmasdan tekshiruv tavsiya etiladi.";
  }

  if (profile.age <= 16) {
    notes.push("Bolalarda alomatlar tez o'zgarishi mumkin, pediatr ko'rigi muhim.");
    if (!specialist.includes("Pediatr")) specialist += "/Pediatr";
  }

  if (profile.gender === "female" && ["appendix_zone", "lower_left_abd", "stomach_zone"].includes(regionKey)) {
    notes.push("Ayollarda pastki qorin og'rig'ida ginekologik sabablar ham baholanadi.");
    if (!specialist.includes("Ginekolog")) specialist += "/Ginekolog";
    route += " (zarurat bo'lsa ginekolog ko'rigi)";
  }

  if (profile.gender === "female" && ["pelvis_front", "genital_zone", "groin_right", "groin_left"].includes(regionKey)) {
    notes.push("Ayollar uchun kichik tos va reproduktiv organlar differensial baholandi.");
    if (!specialist.includes("Ginekolog")) specialist += "/Ginekolog";
  }

  if (profile.gender === "male" && ["kidney_right_back", "kidney_left_back", "lower_back"].includes(regionKey) && profile.age >= 45) {
    notes.push("45+ erkaklarda urologik omillarni ham tekshirish foydali.");
    if (!specialist.includes("Urolog")) specialist += "/Urolog";
  }

  if (profile.gender === "male" && ["pelvis_front", "genital_zone", "groin_right", "groin_left"].includes(regionKey)) {
    notes.push("Erkaklar uchun urologik va reproduktiv omillar alohida baholandi.");
    if (!specialist.includes("Urolog")) specialist += "/Urolog";
  }

  return {
    ...baseResult,
    specialist,
    route,
    risk,
    advice,
    profileImpact:
      notes.join(" ") ||
      `Yosh (${profile.age}) va gender (${profile.gender === "male" ? "erkak" : "ayol"}) inobatga olindi, lekin qo'shimcha maxsus xavf omili aniqlanmadi.`,
  };
}

const commonQuestions = [
  "Og'riq to'satdan boshlanganmi?",
  "Og'riq kundalik ishga jiddiy xalaqit beryaptimi?",
  "Isitma yoki titroq kuzatildimi?",
  "Yaqinda shu joyga urilish yoki shikast bo'lganmi?",
  "Alomat 24 soatdan ko'proq davom etdimi?",
];

const assessmentTemplates = {
  face: {
    questions: [
      "Teri qizarishi yoki toshma bormi?",
      "Bosganda og'riq kuchayadimi?",
      "Shish bir tomondami?",
      "Yuz mimikasi o'zgardimi?",
      "Yaqinda shamollash bo'lganmi?",
      "Sinus sohasida bosim bormi?",
      "Ko'z atrofida og'riq tarqalyaptimi?",
      "Yiringli ajralma kuzatiladimi?",
      "Yuqori isitma bormi?",
      "Og'riq jag' bilan bog'liqmi?",
    ],
    outcomes: [
      O("Yuz yumshoq to'qima yallig'lanishi", "LOR/Jarroh", "Poliklinika", "O'rta", "Bugun shifokor ko'rigidan o'ting."),
      O("Sinusit ehtimoli", "LOR", "LOR bo'limi", "O'rta", "LOR ko'rigida sinus baholash tavsiya etiladi."),
      O("Trigeminal nerv irritatsiyasi", "Nevrolog", "Nevrologiya", "Yuqori", "Nevrologga 24 soat ichida murojaat qiling."),
      O("Yuz mushak zo'riqishi", "Terapevt", "Rejali qabul", "Past", "Dam va kuzatuv tavsiya qilinadi."),
    ],
    profiles: [[5, 6, 7], [10, 11, 12, 14], [8, 9], [13]],
  },
  ear: {
    questions: [
      "Quloqda og'riq pulsatsionmi?",
      "Eshitish pasayganmi?",
      "Quloqdan suyuqlik kelayaptimi?",
      "Shovqin yoki g'uvillash bormi?",
      "Bosh aylanishi qo'shildimi?",
      "Yaqinda suvga tushgandan keyin boshlandimi?",
      "Jag' harakatida og'riq ortadimi?",
      "Isitma bormi?",
      "Tashqi quloqda shish bormi?",
      "Bir tomonda kuchli bosim bormi?",
    ],
    outcomes: [
      O("Otit ehtimoli", "LOR", "LOR poliklinika", "Yuqori", "Bugun LOR ko'rigidan o'ting."),
      O("Tashqi quloq yallig'lanishi", "LOR", "LOR", "O'rta", "Quloqni quruq saqlang va mutaxassisga boring."),
      O("Vestibulyar buzilish ehtimoli", "Nevrolog/LOR", "Nevrologiya", "Yuqori", "Muvozanat va eshitish tekshiruvini qiling."),
      O("Jag'-quloq bo'g'imi bilan bog'liq og'riq", "Stomatolog", "TMJ ko'rigi", "O'rta", "Jag' bo'g'imini tekshirtiring."),
    ],
    profiles: [[5, 6, 8, 12], [7, 10, 13], [9, 11], [14]],
  },
  nose: {
    questions: [
      "Burun bitishi bormi?",
      "Yuz old qismida bosim bormi?",
      "Burundan qon ketish bo'ldimi?",
      "Hid bilish pasaydimi?",
      "Yiringli burun ajralmasi bormi?",
      "Bosh og'rig'i peshonada kuchlimi?",
      "Aksirish va qichishish bormi?",
      "Travmadan keyin boshlandimi?",
      "Nafas olish bir tomonlama qiyinmi?",
      "Isitma qo'shildimi?",
    ],
    outcomes: [
      O("Rinosinusit ehtimoli", "LOR", "LOR poliklinika", "O'rta", "LOR ko'rigida sinuslar baholansin."),
      O("Allergik rinit ehtimoli", "Allergolog/LOR", "Rejali qabul", "Past", "Allergenni kamaytirib tekshiruvdan o'ting."),
      O("Burun to'sig'i yoki travma asorati", "LOR", "LOR jarrohligi", "Yuqori", "Yaqin vaqtda ko'rikdan o'ting."),
      O("Qon tomirli burun shilliq qavati irritatsiyasi", "Terapevt", "Birlamchi bo'g'in", "Past", "Namlikni oshiring va kuzating."),
    ],
    profiles: [[5, 6, 10, 14], [11, 12], [7, 13], [8, 9]],
  },
  eye: {
    questions: [
      "Ko'rish birdan xiralashdimi?",
      "Ko'zda kuchli og'riq bormi?",
      "Ko'z qizarishi kuchlimi?",
      "Yorug'likka qaraganda og'riq ortadimi?",
      "Ko'z oldida chaqnash yoki qora nuqtalar paydo bo'ldimi?",
      "Ko'zdan yiringli ajralma kelayaptimi?",
      "Qichishish va allergiya belgilari bormi?",
      "Bosh og'rig'i birga kuzatilyaptimi?",
      "Ko'z atrofi shishganmi?",
      "Kontakt linza taqqandan keyin boshlanganmi?",
    ],
    outcomes: [
      O("O'tkir glaukoma ehtimoli", "Oftalmolog", "Shoshilinch oftalmologiya", "Shoshilinch", "Darhol shoshilinch yordamga murojaat qiling."),
      O("To'r parda muammosi ehtimoli", "Oftalmolog", "Ko'z markazi", "Yuqori", "Bugunning o'zida ko'rikdan o'ting."),
      O("Infeksion kon'yunktivit ehtimoli", "Oftalmolog", "Poliklinika", "O'rta", "Bugun yoki ertaga ko'rikdan o'ting."),
      O("Allergik kon'yunktivit ehtimoli", "Oftalmolog/Allergolog", "Rejali qabul", "Past", "Allergenni cheklang va rejali ko'rik qiling."),
    ],
    profiles: [[5, 6, 7, 8], [5, 9, 10, 13], [7, 11, 14], [11, 12]],
  },
  dental: {
    questions: [
      "Og'riq urib turuvchi va kuchlimi?",
      "Sovuq-issiq ta'sirida og'riq ortadimi?",
      "Yuzda shish bormi?",
      "Milkdan qon/yiring keladimi?",
      "Og'iz ochishda qiyinchilik bormi?",
      "Jag' bo'g'imida qarsillash bormi?",
      "Chaynaganda og'riq kuchayadimi?",
      "Isitma qo'shildimi?",
      "Og'izda achchiq hid yoki ta'm bormi?",
      "Yaqinda tish sinishi bo'lganmi?",
    ],
    outcomes: [
      O("Tish ildizi absessi ehtimoli", "Stomatolog", "Stomatologiya shoshilinch xonasi", "Yuqori", "Bugun stomatologga boring."),
      O("Pulpit yoki chuqur karies ehtimoli", "Stomatolog", "Stomatologiya", "O'rta", "Yaqin 1-2 kun ichida davolanishni boshlang."),
      O("Milk yallig'lanishi (gingivit/periodontit)", "Stomatolog", "Rejali stomatologiya", "O'rta", "Og'iz gigiyenasini kuchaytirib ko'rikdan o'ting."),
      O("Jag' bo'g'imi disfunktsiyasi", "Stomatolog/Jag' jarrohi", "TMJ ko'rigi", "Past", "Rejali mutaxassisga murojaat qiling."),
    ],
    profiles: [[5, 7, 10, 12], [5, 6, 11], [8, 13], [9, 14]],
  },
  throat: {
    questions: [
      "Yutinishda kuchli og'riq bormi?",
      "Tomoqda oq qoplama ko'ryapsizmi?",
      "Ovoz bo'g'ilganmi?",
      "Quruq yo'tal bormi?",
      "Nafas olish qiyinlashganmi?",
      "Bo'yinda limfa tugunlari kattalashganmi?",
      "Quloqqa tarqaluvchi og'riq bormi?",
      "Burun bitishi birga bormi?",
      "Yutinishda suyuqlik ham qiyin o'tyaptimi?",
      "Alomat 1 haftadan oshdimi?",
    ],
    outcomes: [
      O("Bakterial tonzillit ehtimoli", "LOR", "LOR poliklinika", "Yuqori", "Bugun LOR ko'rigiga boring."),
      O("Virusli faringit/laringit ehtimoli", "Terapevt/LOR", "Birlamchi bo'g'in", "O'rta", "Suyuqlik iching, ertaga ko'rikdan o'ting."),
      O("Peritonzillyar asorat ehtimoli", "LOR", "Shoshilinch bo'lim", "Shoshilinch", "Darhol shoshilinch yordamga murojaat qiling."),
      O("Allergik yoki irritativ tomoq bezovtaligi", "Terapevt", "Rejali qabul", "Past", "Allergen/irritantni cheklang."),
    ],
    profiles: [[5, 6, 7, 10], [5, 8, 12], [9, 13], [11]],
  },
  heart: {
    questions: [
      "Og'riq chap qo'lga tarqalyaptimi?",
      "Jag' yoki yelkaga tarqalyaptimi?",
      "Sovuq ter chiqyaptimi?",
      "Nafas qisishi bormi?",
      "Og'riq bosuvchi/siquvchi tusdami?",
      "Harakatda og'riq ortadimi?",
      "Nafas olganda sanchuvchi bo'ladimi?",
      "Yurak urishi tezlashganini sezyapsizmi?",
      "Ko'ngil aynishi bor-mi?",
      "Og'riq 20 daqiqadan ko'p davom etdimi?",
    ],
    outcomes: [
      O("O'tkir koronar sindrom ehtimoli", "Kardiolog", "Kardiologik shoshilinch bo'lim", "Shoshilinch", "Darhol 103 ga qo'ng'iroq qiling."),
      O("Stenokardiya ehtimoli", "Kardiolog", "Kardiologiya", "Yuqori", "Bugunning o'zida EKG/EKO qildiring."),
      O("Plevral/mushaklararo ko'krak og'rig'i", "Terapevt/Pulmonolog", "Terapiya bo'limi", "O'rta", "Bugun yoki ertaga ko'rikdan o'ting."),
      O("Refluks bilan bog'liq ko'krak noqulayligi", "Gastroenterolog", "Rejali qabul", "Past", "Rejali tekshiruvdan o'ting."),
    ],
    profiles: [[5, 6, 7, 8, 9, 13, 14], [5, 8, 10], [11, 12], [14]],
  },
  abdomen: {
    questions: [
      "Og'riq ovqatdan keyin kuchayadimi?",
      "Ko'ngil aynishi bormi?",
      "Qusish bo'ldimi?",
      "Qorin dam bo'lishi bormi?",
      "Ich ketishi kuzatildimi?",
      "Ich qotishi bormi?",
      "Qora najas yoki qon aralash najas bormi?",
      "Og'riq bitta nuqtada aniq turadimi?",
      "Sarg'ayish belgisi bormi?",
      "Og'riq orqaga tarqalyaptimi?",
    ],
    outcomes: [
      O("Gastrit/dispepsiya ehtimoli", "Gastroenterolog", "Gastro qabuli", "O'rta", "Rejali tekshiruvdan o'ting."),
      O("Appenditsit yoki o'tkir qorin ehtimoli", "Jarroh", "Shoshilinch jarrohlik", "Shoshilinch", "Darhol shifoxonaga boring."),
      O("Jigar/o't yo'li zararlanishi ehtimoli", "Gastroenterolog", "UZI + laboratoriya", "Yuqori", "Bugun tekshiruvdan o'ting."),
      O("Ichak yallig'lanishi yoki funksional spazm", "Terapevt/Gastroenterolog", "Terapiya bo'limi", "O'rta", "24 soat ichida ko'rikdan o'ting."),
    ],
    profiles: [[5, 6, 8], [7, 9, 13], [14], [10, 11, 12]],
  },
  renal: {
    questions: [
      "Bel yonida sanchuvchi og'riq bormi?",
      "Og'riq chovga tarqalyaptimi?",
      "Siydikda qon ko'rdingizmi?",
      "Siyishda achishish bormi?",
      "Siydik tez-tez keladimi?",
      "Isitma yuqorimi?",
      "Ko'ngil aynishi bor-mi?",
      "Shishlar kuzatildimi?",
      "Qon bosimi ko'tarildimi?",
      "Og'riq to'lqin-to'lqin bo'lib keladimi?",
    ],
    outcomes: [
      O("Buyrak toshi (renal kolika)", "Urolog", "Urologiya shoshilinch qabuli", "Yuqori", "Bugunning o'zida shifokorga boring."),
      O("Siydik yo'li infeksiyasi/pielonefrit", "Urolog/Terapevt", "Terapiya/Urologiya", "Yuqori", "Bugun tahlillar bilan ko'rikdan o'ting."),
      O("Buyrak funksiyasi buzilishi ehtimoli", "Nefrolog", "Nefrologiya", "Yuqori", "24 soat ichida laborator tekshiruv qiling."),
      O("Mushak-bel zo'riqishi", "Terapevt", "Birlamchi bo'g'in", "Past", "Dam oling, saqlansa ko'rikdan o'ting."),
    ],
    profiles: [[5, 6, 7, 14], [8, 9, 10], [12, 13], [11]],
  },
  neck: {
    questions: [
      "Bo'yin harakati cheklanganmi?",
      "Qo'lga uvishish tarqalyaptimi?",
      "Bo'yinda qotishish bormi?",
      "Bosh og'rig'i qo'shilyaptimi?",
      "Bosh aylanishi bormi?",
      "Yutinishda qiyinchilik bormi?",
      "Limfa tugunlari kattalashganmi?",
      "Nafas olish qiyinlashganmi?",
      "Yaqinda travma bo'lganmi?",
      "Uzoq kompyuterda o'tirish bilan kuchayadimi?",
    ],
    outcomes: [
      O("Servikal osteoxondroz/nerv siqilishi", "Nevrolog", "Nevrologiya", "O'rta", "Rejali nevrolog ko'rigiga yoziling."),
      O("Mushak-pay cho'zilishi", "Travmatolog", "Travmatologiya", "O'rta", "Og'riq kuchli bo'lsa rentgen tekshiruvi qiling."),
      O("LOR yoki limfa yallig'lanishi", "LOR/Terapevt", "LOR poliklinika", "O'rta", "1-2 kun ichida ko'rikdan o'ting."),
      O("Nafas yo'li xavfli shishi ehtimoli", "LOR", "Shoshilinch bo'lim", "Shoshilinch", "Darhol tez yordam chaqiring."),
    ],
    profiles: [[5, 6, 7, 8, 9], [13], [10, 11], [12]],
  },
  limb: {
    questions: [
      "Harakatda og'riq keskin kuchayadimi?",
      "Shish bormi?",
      "Qizarish bormi?",
      "Bo'g'im issiq sezilyaptimi?",
      "Qarsillash yoki qulflanish bormi?",
      "Travmadan keyin boshlanganmi?",
      "Uvishish bormi?",
      "Ertalab qotish bo'ladimi?",
      "Tayanish qiyinmi?",
      "Kechasi ham og'riq bezovta qiladimi?",
    ],
    outcomes: [
      O("Yallig'lanishli bo'g'im holati", "Ortoped/Revmatolog", "Ortopediya", "Yuqori", "Yaqin 24 soatda ko'rikdan o'ting."),
      O("Pay/menisk/ligament shikasti", "Ortoped", "MRT + ortopediya", "Yuqori", "Mutaxassis tekshiruvini kechiktirmang."),
      O("Sinish yoki jiddiy travma ehtimoli", "Travmatolog", "Shoshilinch travmatologiya", "Shoshilinch", "Darhol travmatologik yordamga boring."),
      O("Ortiqcha yuklama bilan bog'liq og'riq", "Terapevt/Ortoped", "Rejali ko'rik", "Past", "Dam berish va rejali ko'rik tavsiya etiladi."),
    ],
    profiles: [[6, 7, 8, 9], [10, 12, 14], [11, 13], [5]],
  },
};

const templateByRegion = {
  forehead: "face",
  crown: "face",
  temple_right: "face",
  temple_left: "face",
  occiput: "neck",
  brow_right: "face",
  brow_left: "face",
  eye_right: "eye",
  eye_left: "eye",
  ear_right: "ear",
  ear_left: "ear",
  nose: "nose",
  cheek_right: "face",
  cheek_left: "face",
  mouth: "dental",
  teeth: "dental",
  chin: "face",
  throat: "throat",
  heart_zone: "heart",
  rib_back_right: "ribBack",
  rib_back_left: "ribBack",
  liver_zone: "abdomen",
  spleen_zone: "abdomen",
  stomach_zone: "abdomen",
  appendix_zone: "abdomen",
  lower_left_abd: "abdomen",
  pelvis_front: "abdomen",
  groin_right: "renal",
  groin_left: "renal",
  genital_zone: "renal",
  kidney_right_back: "renal",
  kidney_left_back: "renal",
  buttock_right: "limb",
  buttock_left: "limb",
  neck_front: "neck",
  neck_back: "neck",
  shoulder_right: "limb",
  shoulder_left: "limb",
  upper_arm_right: "limb",
  upper_arm_left: "limb",
  lower_back: "renal",
  thigh_right: "limb",
  thigh_left: "limb",
  knee_right: "limb",
  knee_left: "limb",
  calf_right: "limb",
  calf_left: "limb",
  elbow_right: "limb",
  elbow_left: "limb",
  fingers_right: "limb",
  fingers_left: "limb",
  heel_right: "limb",
  heel_left: "limb",
};

const subpartCatalog = {
  forehead: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Mushak" },
    { id: "frontal_bone", label: "Peshona suyagi" },
    { id: "sinus", label: "Peshona sinusi" },
  ],
  crown: [
    { id: "skin", label: "Bosh terisi" },
    { id: "muscle", label: "Aponevroz/mushak" },
    { id: "bone", label: "Bosh suyagi tepasi" },
    { id: "nerve", label: "Yuzaki nervlar" },
  ],
  temple_right: [
    { id: "skin", label: "Chakka terisi" },
    { id: "muscle", label: "Chakka mushagi" },
    { id: "vessel", label: "Qon tomir" },
    { id: "nerve", label: "Nerv" },
  ],
  temple_left: [
    { id: "skin", label: "Chakka terisi" },
    { id: "muscle", label: "Chakka mushagi" },
    { id: "vessel", label: "Qon tomir" },
    { id: "nerve", label: "Nerv" },
  ],
  occiput: [
    { id: "skin", label: "Ensa terisi" },
    { id: "muscle", label: "Bo'yin-ensa mushagi" },
    { id: "bone", label: "Ensa suyagi" },
    { id: "nerve", label: "Ensadagi nervlar" },
  ],
  brow_right: [
    { id: "skin", label: "Qosh terisi" },
    { id: "nerve", label: "Qosh nervi" },
    { id: "sinus", label: "Sinus devori" },
  ],
  brow_left: [
    { id: "skin", label: "Qosh terisi" },
    { id: "nerve", label: "Qosh nervi" },
    { id: "sinus", label: "Sinus devori" },
  ],
  eye_right: [
    { id: "conjunctiva", label: "Ko'z yuzasi (kon'yunktiva)" },
    { id: "cornea", label: "Shox parda" },
    { id: "retina", label: "To'r parda" },
    { id: "eyelid", label: "Qovoq" },
  ],
  eye_left: [
    { id: "conjunctiva", label: "Ko'z yuzasi (kon'yunktiva)" },
    { id: "cornea", label: "Shox parda" },
    { id: "retina", label: "To'r parda" },
    { id: "eyelid", label: "Qovoq" },
  ],
  nose: [
    { id: "skin", label: "Burun terisi" },
    { id: "mucosa", label: "Burun shilliq qavati" },
    { id: "septum", label: "Burun to'sig'i" },
    { id: "sinus", label: "Sinuslar" },
  ],
  ear_right: [
    { id: "outer_ear", label: "Tashqi quloq" },
    { id: "middle_ear", label: "O'rta quloq" },
    { id: "inner_ear", label: "Ichki quloq" },
    { id: "tmj", label: "Jag'-quloq bo'g'imi" },
  ],
  ear_left: [
    { id: "outer_ear", label: "Tashqi quloq" },
    { id: "middle_ear", label: "O'rta quloq" },
    { id: "inner_ear", label: "Ichki quloq" },
    { id: "tmj", label: "Jag'-quloq bo'g'imi" },
  ],
  cheek_right: [
    { id: "skin", label: "Yonoq terisi" },
    { id: "muscle", label: "Mimik mushak" },
    { id: "salivary", label: "So'lak bezi" },
    { id: "maxilla", label: "Yuqori jag' suyagi" },
  ],
  cheek_left: [
    { id: "skin", label: "Yonoq terisi" },
    { id: "muscle", label: "Mimik mushak" },
    { id: "salivary", label: "So'lak bezi" },
    { id: "maxilla", label: "Yuqori jag' suyagi" },
  ],
  mouth: [
    { id: "lips", label: "Lab" },
    { id: "gums", label: "Milk" },
    { id: "tongue", label: "Til" },
    { id: "oral_mucosa", label: "Og'iz shilliq qavati" },
  ],
  teeth: [
    { id: "enamel", label: "Emal qatlami" },
    { id: "pulp", label: "Tish nervi (pulpa)" },
    { id: "root", label: "Tish ildizi" },
    { id: "gum", label: "Milk" },
  ],
  chin: [
    { id: "skin", label: "Iyak terisi" },
    { id: "muscle", label: "Mushak" },
    { id: "mandible", label: "Pastki jag' suyagi" },
  ],
  throat: [
    { id: "tonsil", label: "Bodomcha" },
    { id: "pharynx", label: "Halqum" },
    { id: "larynx", label: "Hiqildoq" },
    { id: "thyroid", label: "Qalqonsimon bez" },
  ],
  heart_zone: [
    { id: "skin", label: "Ko'krak terisi" },
    { id: "muscle", label: "Ko'krak mushagi" },
    { id: "rib", label: "Qovurg'a/suyak" },
    { id: "heart", label: "Yurak va tomirlar" },
    { id: "lung", label: "O'pka plevrasi" },
  ],
  rib_back_right: [
    { id: "skin", label: "Orqa terisi" },
    { id: "muscle", label: "Qovurg'a oralig'i mushagi" },
    { id: "rib", label: "Qovurg'a suyagi" },
    { id: "lung", label: "O'pka plevrasi" },
  ],
  rib_back_left: [
    { id: "skin", label: "Orqa terisi" },
    { id: "muscle", label: "Qovurg'a oralig'i mushagi" },
    { id: "rib", label: "Qovurg'a suyagi" },
    { id: "lung", label: "O'pka plevrasi" },
  ],
  stomach_zone: [
    { id: "skin", label: "Qorin terisi" },
    { id: "muscle", label: "Qorin mushagi" },
    { id: "stomach", label: "Oshqozon" },
    { id: "pancreas", label: "Oshqozon osti bez sohasi" },
  ],
  liver_zone: [
    { id: "liver", label: "Jigar" },
    { id: "gallbladder", label: "O't pufagi" },
    { id: "rib", label: "Qovurg'a" },
  ],
  spleen_zone: [
    { id: "spleen", label: "Taloq" },
    { id: "rib", label: "Qovurg'a" },
    { id: "colon", label: "Yo'g'on ichak burchagi" },
  ],
  appendix_zone: [
    { id: "appendix", label: "Appendiks" },
    { id: "colon", label: "Ko'r ichak" },
    { id: "muscle", label: "Qorin devori mushagi" },
  ],
  lower_left_abd: [
    { id: "colon", label: "Ichak" },
    { id: "muscle", label: "Qorin mushagi" },
    { id: "pelvis", label: "Kichik tos a'zolari" },
  ],
  pelvis_front: [
    { id: "skin", label: "Chanoq terisi" },
    { id: "muscle", label: "Qorin pastki mushagi" },
    { id: "bladder", label: "Siydik pufagi" },
    { id: "pelvic_organs", label: "Kichik tos a'zolari" },
  ],
  groin_right: [
    { id: "skin", label: "Chov terisi" },
    { id: "lymph", label: "Limfa tugunlari" },
    { id: "vessel", label: "Qon tomir va nerv" },
    { id: "tendon", label: "Pay va boylam" },
  ],
  groin_left: [
    { id: "skin", label: "Chov terisi" },
    { id: "lymph", label: "Limfa tugunlari" },
    { id: "vessel", label: "Qon tomir va nerv" },
    { id: "tendon", label: "Pay va boylam" },
  ],
  genital_zone: [
    { id: "skin", label: "Teri va yumshoq to'qima" },
    { id: "urethra", label: "Siydik yo'li" },
    { id: "reproductive", label: "Reproduktiv a'zolar" },
    { id: "vessel", label: "Qon tomir va nerv" },
  ],
  kidney_right_back: [
    { id: "kidney", label: "Buyrak" },
    { id: "ureter", label: "Siydik nayi" },
    { id: "muscle", label: "Bel mushagi" },
  ],
  kidney_left_back: [
    { id: "kidney", label: "Buyrak" },
    { id: "ureter", label: "Siydik nayi" },
    { id: "muscle", label: "Bel mushagi" },
  ],
  neck_front: [
    { id: "thyroid", label: "Qalqonsimon bez" },
    { id: "lymph", label: "Limfa tuguni" },
    { id: "trachea", label: "Nafas nayi" },
  ],
  neck_back: [
    { id: "muscle", label: "Bo'yin mushagi" },
    { id: "nerve", label: "Nerv ildizi" },
    { id: "vertebra", label: "Umurtqa suyaklari" },
  ],
  shoulder_right: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Deltoid mushak" },
    { id: "joint", label: "Yelka bo'g'imi" },
    { id: "tendon", label: "Rotator paylari" },
    { id: "bone", label: "O'mrov-kurak-suyak" },
  ],
  shoulder_left: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Deltoid mushak" },
    { id: "joint", label: "Yelka bo'g'imi" },
    { id: "tendon", label: "Rotator paylari" },
    { id: "bone", label: "O'mrov-kurak-suyak" },
  ],
  upper_arm_right: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Biseps/triseps mushagi" },
    { id: "bone", label: "Yelka suyagi (humerus)" },
    { id: "nerve", label: "Nervlar" },
  ],
  upper_arm_left: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Biseps/triseps mushagi" },
    { id: "bone", label: "Yelka suyagi (humerus)" },
    { id: "nerve", label: "Nervlar" },
  ],
  lower_back: [
    { id: "muscle", label: "Bel mushagi" },
    { id: "disc", label: "Disk" },
    { id: "vertebra", label: "Umurtqa" },
    { id: "nerve", label: "Nerv" },
  ],
  buttock_right: [
    { id: "skin", label: "Teri" },
    { id: "gluteus", label: "Dumba mushagi" },
    { id: "sciatic", label: "O'tirgich nerv" },
    { id: "hip_joint", label: "Son bo'g'imi" },
  ],
  buttock_left: [
    { id: "skin", label: "Teri" },
    { id: "gluteus", label: "Dumba mushagi" },
    { id: "sciatic", label: "O'tirgich nerv" },
    { id: "hip_joint", label: "Son bo'g'imi" },
  ],
  thigh_right: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Son mushaklari" },
    { id: "bone", label: "Son suyagi (femur)" },
    { id: "vessel", label: "Qon tomir" },
    { id: "nerve", label: "Nerv" },
  ],
  thigh_left: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Son mushaklari" },
    { id: "bone", label: "Son suyagi (femur)" },
    { id: "vessel", label: "Qon tomir" },
    { id: "nerve", label: "Nerv" },
  ],
  calf_right: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Boldir mushaklari" },
    { id: "tendon", label: "Paylar" },
    { id: "bone", label: "Tibia/fibula suyaklari" },
  ],
  calf_left: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Boldir mushaklari" },
    { id: "tendon", label: "Paylar" },
    { id: "bone", label: "Tibia/fibula suyaklari" },
  ],
  knee_right: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Mushak/pay" },
    { id: "joint", label: "Bo'g'im" },
    { id: "meniscus", label: "Menisk" },
    { id: "bone", label: "Suyak" },
  ],
  knee_left: [
    { id: "skin", label: "Teri" },
    { id: "muscle", label: "Mushak/pay" },
    { id: "joint", label: "Bo'g'im" },
    { id: "meniscus", label: "Menisk" },
    { id: "bone", label: "Suyak" },
  ],
  elbow_right: [
    { id: "skin", label: "Teri" },
    { id: "tendon", label: "Pay" },
    { id: "joint", label: "Bo'g'im" },
    { id: "bone", label: "Suyak" },
  ],
  elbow_left: [
    { id: "skin", label: "Teri" },
    { id: "tendon", label: "Pay" },
    { id: "joint", label: "Bo'g'im" },
    { id: "bone", label: "Suyak" },
  ],
  fingers_right: [
    { id: "skin", label: "Teri" },
    { id: "tendon", label: "Pay" },
    { id: "joint", label: "Bo'g'im" },
    { id: "bone", label: "Falanga suyaklari" },
  ],
  fingers_left: [
    { id: "skin", label: "Teri" },
    { id: "tendon", label: "Pay" },
    { id: "joint", label: "Bo'g'im" },
    { id: "bone", label: "Falanga suyaklari" },
  ],
  heel_right: [
    { id: "skin", label: "Teri" },
    { id: "fascia", label: "Plantar fastsiya" },
    { id: "joint", label: "Bo'g'im" },
    { id: "bone", label: "Tovon suyagi" },
  ],
  heel_left: [
    { id: "skin", label: "Teri" },
    { id: "fascia", label: "Plantar fastsiya" },
    { id: "joint", label: "Bo'g'im" },
    { id: "bone", label: "Tovon suyagi" },
  ],
};

function buildPlan(regionKey, selectedSubpart, profile) {
  const templateName = templateByRegion[regionKey] || "limb";
  const template = assessmentTemplates[templateName];
  const profileSpecificQuestions = [];

  if (profile.age < 16) profileSpecificQuestions.push("Bola yoshida o'sish bilan bog'liq og'riq bo'lishi mumkinmi?");
  if (profile.age >= 60) profileSpecificQuestions.push("Yoshi katta bo'lgani uchun surunkali kasalliklar bormi?");
  if (profile.gender === "female") profileSpecificQuestions.push("Ayollar salomatligiga oid qo'shimcha belgilar bormi?");
  if (profile.gender === "male") profileSpecificQuestions.push("Erkaklar salomatligiga oid qo'shimcha urologik belgilar bormi?");

  const subpartQuestionBank = {
    joint: ["Bo'g'im qotib qoladimi?", "Harakat boshlaganda og'riq kuchayadimi?", "Shish va issiqlik bormi?"],
    bone: ["Suyakni bosganda og'riq nuqtaviymi?", "Travmadan keyin boshlanganmi?", "Tunda ham sanchuvchi og'riq bormi?"],
    muscle: ["Mushak tarangligi bormi?", "Dam olganda kamayadimi?", "Cho'zilganda og'riq kuchayadimi?"],
    tendon: ["Pay bo'ylab tortuvchi og'riq bormi?", "Takroriy harakatdan keyin ortadimi?", "Ertalab qotish bilan boshlanadimi?"],
    nerve: ["Uvishish yoki karaxtlik bormi?", "Tok urgandek sanchish bormi?", "Og'riq yo'nalish bo'ylab tarqalyaptimi?"],
    skin: ["Teri rangi o'zgarganmi?", "Qichishish yoki achishish bormi?", "Toshma yoki shish paydo bo'lganmi?"],
    heart: ["Bosuvchi ko'krak og'rig'i bormi?", "Nafas qisishi birga kelyaptimi?", "Yurak urishi notekis bo'lyaptimi?"],
    kidney: ["Bel yonida sanchiq bormi?", "Siydikda o'zgarish sezildimi?", "Isitma bilan birgami?"],
    uterus: ["Hayz sikli bilan bog'liq og'riqmi?", "Pastki qorin bosimi bormi?", "Ajralma yoki qon kelishi o'zgarganmi?"],
    ovary: ["Bir tomonda kuchli pastki qorin og'rig'i bormi?", "Ko'ngil aynishi bilan birgami?", "Hayz oralig'ida og'riq bo'ladimi?"],
    prostate: ["Siydik boshlash qiyinlashdimi?", "Tez-tez siyish bormi?", "Chanoq ichida bosim bormi?"],
    testis: ["Bir tomonda shish yoki og'riq bormi?", "Yurishda og'riq ortadimi?", "Tegilganda kuchayadimi?"],
  };

  const subpartQuestions = selectedSubpart
    ? [
        `Aniq og'riq asosan ${selectedSubpart.label.toLowerCase()} sohasidami?`,
        `${selectedSubpart.label}da bosganda og'riq ortadimi?`,
        ...((subpartQuestionBank[selectedSubpart.id] || []).slice(0, 3)),
      ]
    : [];

  const questions = [...commonQuestions, ...template.questions, ...profileSpecificQuestions, ...subpartQuestions];
  return {
    questions,
    outcomes: template.outcomes,
    profiles: template.profiles,
  };
}

function renderSubpartChoices(regionKey, n) {
  const node = medicalKnowledgeBase[regionKey];
  let options = subpartCatalog[regionKey] || [];

  if (regionKey === "genital_zone" && patientProfile.gender === "male") {
    options = [
      { id: "skin", label: "Teri va yumshoq to'qima" },
      { id: "urethra", label: "Siydik yo'li" },
      { id: "prostate", label: "Prostata va atrof bezlar" },
      { id: "testis", label: "Moyak va urug' yo'llari" },
    ];
  }

  if (regionKey === "genital_zone" && patientProfile.gender === "female") {
    options = [
      { id: "skin", label: "Teri va yumshoq to'qima" },
      { id: "urethra", label: "Siydik yo'li" },
      { id: "uterus", label: "Bachadon va tuxumdon sohasi" },
      { id: "vaginal", label: "Qin va atrof to'qimalar" },
    ];
  }

  if (regionKey === "pelvis_front" && patientProfile.gender === "male") {
    options = [
      { id: "skin", label: "Chanoq terisi" },
      { id: "bladder", label: "Siydik pufagi" },
      { id: "prostate", label: "Prostata" },
      { id: "pelvic_organs", label: "Kichik tos a'zolari" },
    ];
  }

  if (regionKey === "pelvis_front" && patientProfile.gender === "female") {
    options = [
      { id: "skin", label: "Chanoq terisi" },
      { id: "bladder", label: "Siydik pufagi" },
      { id: "uterus", label: "Bachadon" },
      { id: "ovary", label: "Tuxumdonlar" },
    ];
  }
  if (!node || options.length === 0) {
    beginDynamicAssessment(regionKey, null, n);
    return;
  }

  subpartTitle.textContent = `${node.name} ichida aynan qaysi tuzilma ko'proq og'riyapti?`;
  subpartActions.innerHTML = "";

  for (const option of options) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip-btn";
    btn.textContent = option.label;
    btn.addEventListener("click", () => {
      beginDynamicAssessment(regionKey, option, n);
    });
    subpartActions.appendChild(btn);
  }

  questionBlock.classList.add("hidden");
  resultBlock.classList.add("hidden");
  subpartBlock.classList.remove("hidden");
}

function evaluatePlan(plan, answers, profile, regionKey) {
  const scored = plan.outcomes.map((outcome, idx) => {
    const profileMask = plan.profiles[idx] || [];
    let score = 0;
    for (const qIdx of profileMask) {
      if (answers[qIdx]) score += 1;
    }
    return { ...outcome, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  const maxScore = Math.max(1, top.score);
  const possibilities = scored
    .slice(0, 3)
    .map((x) => `${x.diagnosis} (${Math.round((x.score / maxScore) * 100)}%)`)
    .join("; ");

  const baseResult = {
    diagnosis: top.diagnosis,
    possibilities,
    specialist: top.specialist,
    route: top.route,
    risk: top.risk,
    advice: top.advice,
    patient: patientLabel(profile),
  };

  return applyProfileAdjustments(baseResult, profile, regionKey);
}

function renderQuestion() {
  if (!diagnosisState.plan) return;
  const question = diagnosisState.plan.questions[diagnosisState.questionIndex];
  stepInfo.textContent = `Savol ${diagnosisState.questionIndex + 1} / ${diagnosisState.plan.questions.length}`;
  questionText.textContent = question;
  questionBlock.classList.remove("hidden");
}

function renderResult(result) {
  const structureLabel = diagnosisState.selectedSubpart ? diagnosisState.selectedSubpart.label : "Aniqlanmagan";
  questionBlock.classList.add("hidden");
  subpartBlock.classList.add("hidden");
  resultBlock.classList.remove("hidden");
  resultPatient.textContent = `${result.patient} | Tuzilma: ${structureLabel}`;
  resultDiagnosis.textContent = result.diagnosis;
  resultPossibilities.textContent = result.possibilities;
  resultSpecialist.textContent = result.specialist;
  resultRoute.textContent = result.route;
  resultRisk.textContent = result.risk;
  if (resultConfidence) {
    const c = Number(result.confidence);
    resultConfidence.textContent = Number.isFinite(c) ? `${Math.round(c * 100)}%` : "Aniqlanmagan";
  }
  resultProfileImpact.textContent = result.profileImpact;
  resultAdvice.textContent = result.advice;
  riskBadge.textContent = result.risk;
  riskBadge.style.background = riskStyle[result.risk] || "rgba(255,255,255,0.1)";
}

function answerQuestion(answer) {
  if (groqState.active) {
    const optionText = answer ? groqState.currentOptions[0] || "Ha" : groqState.currentOptions[1] || "Yo'q";
    answerDynamicOption(optionText);
    return;
  }
  if (!diagnosisState.plan) return;
  diagnosisState.answers[diagnosisState.questionIndex] = answer;
  if (diagnosisState.questionIndex < diagnosisState.plan.questions.length - 1) {
    diagnosisState.questionIndex += 1;
    renderQuestion();
    return;
  }
  const result = evaluatePlan(diagnosisState.plan, diagnosisState.answers, patientProfile, diagnosisState.selectedKey);
  renderResult(result);
}

function startDiagnostic(key, n) {
  if (!patientProfile.ready) {
    selectedPart.textContent = "Avval bemor ma'lumotlarini kiriting: ism, familiya, gender, yosh.";
    if (window.__appStatus) window.__appStatus("Diagnostikani boshlash uchun bemor ma'lumotlarini saqlang.");
    return;
  }

  const node = medicalKnowledgeBase[key];
  if (!node) return;
  diagnosisState.selectedKey = key;
  diagnosisState.selectedSubpart = null;
  diagnosisState.questionIndex = 0;
  diagnosisState.plan = null;
  diagnosisState.answers = [];
  selectedPart.textContent = `Tanlangan qism: ${node.name}. Endi ichki tuzilmani tanlang.`;
  resetResultUI();
  renderSubpartChoices(key, n);
}

populateBirthYears();
loadGroqApiKey();

function handleEntrySubmit() {
  const firstName = (entryFirstName?.value || "").trim();
  const lastName = (entryLastName?.value || "").trim();
  const gender = entryGender?.value || "";
  const rawYearOrAge = Number(birthYearInput?.value || 0);
  const currentYear = new Date().getFullYear();
  let birthYear = 0;
  let age = -1;

  // Accept both birth year (e.g. 2004) and age (e.g. 22).
  if (Number.isFinite(rawYearOrAge) && rawYearOrAge > 0 && rawYearOrAge <= 120) {
    age = Math.floor(rawYearOrAge);
    birthYear = currentYear - age;
  } else {
    birthYear = Math.floor(rawYearOrAge);
    age = currentYear - birthYear;
  }

  if (!firstName || !lastName || !gender || !Number.isFinite(birthYear) || birthYear < currentYear - 120 || birthYear > currentYear || age <= 0 || age > 120) {
    if (window.__appStatus) window.__appStatus("Kirish uchun ism, familiya, gender va yosh/yilni to'g'ri kiriting.");
    return;
  }

  patientProfile.firstName = firstName;
  patientProfile.lastName = lastName;
  patientProfile.gender = gender;
  patientProfile.birthYear = birthYear;
  patientProfile.age = age;
  patientProfile.ready = true;

  profileSummary.textContent = `Bemor: ${patientLabel(patientProfile)}. Endi modeldan hudud tanlang.`;
  showMainApp();
  const modelPath =
    gender === "female"
      ? MODEL_PATHS.female
      : MODEL_PATHS.male || MODEL_PATHS.fallbackMale;
  loadBodyModel(modelPath, gender);
  if (window.__appStatus) window.__appStatus("Bemor ma'lumotlari qabul qilindi. Endi diagnostikani boshlang.");
}

window.__handleEntrySubmit = handleEntrySubmit;

if (entryForm && !entryForm.dataset.inlineSubmitHook) {
  entryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    handleEntrySubmit();
  });
}

function handlePick(event) {
  if (!bodyModel || bodyMeshes.length === 0) return;
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(bodyMeshes, true);
  let n = null;
  if (hits.length > 0) {
    n = normalizePoint(hits[0].point);
  }
  if (!n) {
    // If raycast misses (common on thin meshes), infer from screen and retry detection robustly.
    n = inferNormalizedFromScreen(pointer.x, pointer.y);
  }

  if (manualLabelMode) {
    openManualLabelEditor(n);
    return;
  }

  const part = detectBodyPart(n);
  if (!part) {
    selectedPart.textContent = `Nuqta aniqlanmadi (${formatCoord(n)}). Iltimos, aniq anatomik hududni bosing.`;
    return;
  }

  const detectedNode = medicalKnowledgeBase[part];
  if (detectedNode) {
    selectedPart.textContent = `Aniqlangan hudud: ${detectedNode.name} (${formatCoord(n)})`;
  }

  startDiagnostic(part, n);
}

function fitRenderer() {
  const wrap = canvas.parentElement;
  if (!wrap) return;
  const rawWidth = wrap.clientWidth - 28;
  const rawHeight = Math.max(420, wrap.clientHeight - 28);
  if (rawWidth < 100) return;
  const width = rawWidth;
  const height = rawHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function getBoxSize(obj) {
  const box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  box.getSize(size);
  return { box, size };
}

function getPreciseMeshBounds(meshes) {
  const box = new THREE.Box3();
  const temp = new THREE.Vector3();
  let hasData = false;

  for (const mesh of meshes) {
    if (!mesh.geometry) continue;
    mesh.geometry.computeBoundingBox();
    const gbox = mesh.geometry.boundingBox;
    if (!gbox) continue;

    const corners = [
      [gbox.min.x, gbox.min.y, gbox.min.z],
      [gbox.min.x, gbox.min.y, gbox.max.z],
      [gbox.min.x, gbox.max.y, gbox.min.z],
      [gbox.min.x, gbox.max.y, gbox.max.z],
      [gbox.max.x, gbox.min.y, gbox.min.z],
      [gbox.max.x, gbox.min.y, gbox.max.z],
      [gbox.max.x, gbox.max.y, gbox.min.z],
      [gbox.max.x, gbox.max.y, gbox.max.z],
    ];

    for (const c of corners) {
      temp.set(c[0], c[1], c[2]).applyMatrix4(mesh.matrixWorld);
      box.expandByPoint(temp);
      hasData = true;
    }
  }

  return hasData ? box : null;
}

function autoOrientModel(model) {
  let { size } = getBoxSize(model);

  // If model is exported with Z-up, rotate to Y-up.
  if (size.z > size.y * 1.15) {
    model.rotation.x = -Math.PI / 2;
    ({ size } = getBoxSize(model));
  }

  // If model still lies mostly on X axis, rotate toward upright Y axis.
  if (size.x > size.y * 1.15) {
    model.rotation.z = Math.PI / 2;
  }
}

function centerAndFrameModel(model) {
  let { box, size } = getBoxSize(model);
  const center = new THREE.Vector3();
  box.getCenter(center);
  model.position.sub(center);

  ({ box, size } = getBoxSize(model));
  const targetHeight = 3.75;
  if (size.y > 0) {
    model.scale.setScalar(targetHeight / size.y);
  }

  ({ box, size } = getBoxSize(model));
  const preciseBounds = getPreciseMeshBounds(bodyMeshes);
  if (preciseBounds) {
    box = preciseBounds;
    box.getSize(size);
  }
  bbox = box;

  const sphere = new THREE.Sphere();
  box.getBoundingSphere(sphere);
  const fov = (camera.fov * Math.PI) / 180;
  const distance = (sphere.radius / Math.sin(fov / 2)) * 1.35;

  camera.near = Math.max(0.01, distance / 200);
  camera.far = Math.max(100, distance * 20);
  camera.position.set(0, size.y * 0.46, distance);
  camera.updateProjectionMatrix();

  controls.target.set(0, size.y * 0.45, 0);
  controls.minDistance = Math.max(0.08, distance * 0.08);
  controls.maxDistance = Math.max(12, distance * 12);
  controls.update();
}

function zoomBy(multiplier) {
  const dirVec = new THREE.Vector3().subVectors(camera.position, controls.target);
  dirVec.multiplyScalar(multiplier);
  camera.position.copy(controls.target).add(dirVec);

  const dist = camera.position.distanceTo(controls.target);
  if (dist < controls.minDistance) {
    dirVec.setLength(controls.minDistance);
    camera.position.copy(controls.target).add(dirVec);
  }
  if (dist > controls.maxDistance) {
    dirVec.setLength(controls.maxDistance);
    camera.position.copy(controls.target).add(dirVec);
  }
  controls.update();
}

function loadBodyModel(modelPath, modelGender) {
  if (bodyModel) {
    scene.remove(bodyModel);
    bodyModel.traverse((obj) => {
      if (!obj.isMesh) return;
      if (obj.geometry) obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && typeof m.dispose === "function") m.dispose();
      }
    });
    bodyModel = null;
  }

  bodyMeshes = [];
  bbox = null;
  regionVoxelMap = [];
  coordinateTransform = { flipX: false, flipY: false, flipZ: false };
  currentModelGender = modelGender;

  if (!fallbackFigure) {
    fallbackFigure = createFallbackFigure();
    scene.add(fallbackFigure);
  }

  selectedPart.textContent = "Model yuklanmoqda...";
  if (window.__appStatus) window.__appStatus("Model yuklanmoqda...");

  loader.load(
    modelPath,
    (gltf) => {
      bodyModel = gltf.scene;
      bodyModel.traverse((obj) => {
        if (obj.isMesh) {
          bodyMeshes.push(obj);

          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (!m) continue;
            m.side = THREE.DoubleSide;
            m.transparent = false;
            m.opacity = 1;
            if ("metalness" in m) m.metalness = 0.12;
            if ("roughness" in m) m.roughness = 0.82;
            m.needsUpdate = true;
          }
        }
      });
      scene.add(bodyModel);

      autoOrientModel(bodyModel);
      centerAndFrameModel(bodyModel);
      estimateCoordinateTransform(bodyModel);
      buildPoseProfile();

      if (fallbackFigure) {
        scene.remove(fallbackFigure);
        fallbackFigure = null;
      }

      selectedPart.textContent = "Model tayyor. Endi aniq nuqtani bosib diagnostikani boshlang.";
      buildRegionVoxelMap();
      populateManualRegionSelect();
      if (coordinateTransform.flipY && window.__appStatus) {
        window.__appStatus("Model o'qi avtomatik moslandi (yuqori-past to'g'rilandi).");
      }
      if (window.__appStatus) window.__appStatus("Model muvaffaqiyatli yuklandi.");
      fitRenderer();
    },
    undefined,
    (error) => {
      selectedPart.textContent = "Model yuklanmadi. Test 3D figura ko'rsatildi.";
      if (window.__appStatus) window.__appStatus("GLB yuklash xatosi: " + (error?.message || "noma'lum"));
      console.error("GLB yuklash xatosi:", error);
    }
  );
}

canvas.addEventListener("pointerdown", handlePick);
yesBtn.addEventListener("click", () => answerQuestion(true));
noBtn.addEventListener("click", () => answerQuestion(false));
restartBtn.addEventListener("click", () => {
  groqState.active = false;
  groqState.awaiting = false;
  groqState.questionCount = 0;
  groqState.history = [];
  groqState.currentOptions = [];
  diagnosisState.selectedKey = null;
  diagnosisState.selectedSubpart = null;
  diagnosisState.questionIndex = 0;
  diagnosisState.plan = null;
  diagnosisState.answers = [];
  subpartBlock.classList.add("hidden");
  questionBlock.classList.add("hidden");
  resultBlock.classList.add("hidden");
  selectedPart.textContent = "Yangi hudud tanlash uchun modelni bosing.";
  resetQuestionButtonsToDefault();
  resetResultUI();
});

if (manualLabelBtn) {
  manualLabelBtn.addEventListener("click", () => setManualLabelMode(!manualLabelMode));
}

if (saveManualLabelBtn) {
  saveManualLabelBtn.addEventListener("click", () => {
    if (!pendingManualPoint || !manualRegionSelect) return;
    addManualOverride(pendingManualPoint, manualRegionSelect.value);
    if (selectedPart) {
      selectedPart.textContent = `Qo'lda saqlandi: ${getRegionLabel(manualRegionSelect.value)} (${formatCoord(pendingManualPoint)})`;
    }
    closeManualLabelEditor();
  });
}

if (cancelManualLabelBtn) {
  cancelManualLabelBtn.addEventListener("click", () => closeManualLabelEditor());
}

if (zoomInBtn) zoomInBtn.addEventListener("click", () => zoomBy(0.7));
if (zoomOutBtn) zoomOutBtn.addEventListener("click", () => zoomBy(1.6));
if (resetViewBtn) {
  resetViewBtn.addEventListener("click", () => {
    if (bodyModel) centerAndFrameModel(bodyModel);
    if (!bodyModel && fallbackFigure) {
      camera.position.set(0, 0.3, 3.2);
      controls.target.set(0, 0.2, 0);
      controls.update();
    }
  });
}

if (viewFrontBtn) viewFrontBtn.addEventListener("click", () => moveCameraTo(new THREE.Vector3(0, 0.1, 1)));
if (viewBackBtn) viewBackBtn.addEventListener("click", () => moveCameraTo(new THREE.Vector3(0, 0.1, -1)));
if (viewLeftBtn) viewLeftBtn.addEventListener("click", () => moveCameraTo(new THREE.Vector3(1, 0.08, 0)));
if (viewRightBtn) viewRightBtn.addEventListener("click", () => moveCameraTo(new THREE.Vector3(-1, 0.08, 0)));
if (viewTopBtn) viewTopBtn.addEventListener("click", () => moveCameraTo(new THREE.Vector3(0, 1, 0.001)));
if (viewBottomBtn) viewBottomBtn.addEventListener("click", () => moveCameraTo(new THREE.Vector3(0, -1, 0.001)));
if (openHelpBtn) openHelpBtn.addEventListener("click", () => showHelpPage());
if (openDiagnosticBtn) openDiagnosticBtn.addEventListener("click", () => showDiagnosticPage());
if (backToDiagnosticBtn) backToDiagnosticBtn.addEventListener("click", () => showDiagnosticPage());

window.addEventListener("resize", fitRenderer);

function animate() {
  if (fallbackFigure) fallbackFigure.rotation.y += 0.006;
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
