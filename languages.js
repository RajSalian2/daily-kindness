"use strict";
const KINDNESS_LANGUAGES = {
  "en": {
    "name": "English",
    "dir": "ltr"
  },
  "hi": {
    "name": "हिन्दी",
    "dir": "ltr"
  },
  "af": {
    "name": "Afrikaans",
    "dir": "ltr"
  },
  "sq": {
    "name": "shqip",
    "dir": "ltr"
  },
  "am": {
    "name": "አማርኛ",
    "dir": "ltr"
  },
  "ar": {
    "name": "العربية",
    "dir": "rtl"
  },
  "hy": {
    "name": "հայերեն",
    "dir": "ltr"
  },
  "as": {
    "name": "অসমীয়া",
    "dir": "ltr"
  },
  "ay": {
    "name": "Aymara",
    "dir": "ltr"
  },
  "az": {
    "name": "azərbaycan",
    "dir": "ltr"
  },
  "bm": {
    "name": "bamanakan",
    "dir": "ltr"
  },
  "eu": {
    "name": "euskara",
    "dir": "ltr"
  },
  "be": {
    "name": "беларуская",
    "dir": "ltr"
  },
  "bn": {
    "name": "বাংলা",
    "dir": "ltr"
  },
  "bho": {
    "name": "भोजपुरी",
    "dir": "ltr"
  },
  "bs": {
    "name": "bosanski",
    "dir": "ltr"
  },
  "bg": {
    "name": "български",
    "dir": "ltr"
  },
  "ca": {
    "name": "català",
    "dir": "ltr"
  },
  "ceb": {
    "name": "Cebuano",
    "dir": "ltr"
  },
  "ny": {
    "name": "Nyanja",
    "dir": "ltr"
  },
  "zh-CN": {
    "name": "中文（中国）",
    "dir": "ltr"
  },
  "zh-TW": {
    "name": "中文（台灣）",
    "dir": "ltr"
  },
  "co": {
    "name": "Corsican",
    "dir": "ltr"
  },
  "hr": {
    "name": "hrvatski",
    "dir": "ltr"
  },
  "cs": {
    "name": "čeština",
    "dir": "ltr"
  },
  "da": {
    "name": "dansk",
    "dir": "ltr"
  },
  "dv": {
    "name": "Divehi",
    "dir": "rtl"
  },
  "doi": {
    "name": "डोगरी",
    "dir": "ltr"
  },
  "eo": {
    "name": "Esperanto",
    "dir": "ltr"
  },
  "et": {
    "name": "eesti",
    "dir": "ltr"
  },
  "ee": {
    "name": "eʋegbe",
    "dir": "ltr"
  },
  "fil": {
    "name": "Filipino",
    "dir": "ltr"
  },
  "fi": {
    "name": "suomi",
    "dir": "ltr"
  },
  "fr": {
    "name": "français",
    "dir": "ltr"
  },
  "fy": {
    "name": "Frysk",
    "dir": "ltr"
  },
  "gl": {
    "name": "galego",
    "dir": "ltr"
  },
  "ka": {
    "name": "ქართული",
    "dir": "ltr"
  },
  "de": {
    "name": "Deutsch",
    "dir": "ltr"
  },
  "el": {
    "name": "Ελληνικά",
    "dir": "ltr"
  },
  "gn": {
    "name": "Guarani",
    "dir": "ltr"
  },
  "gu": {
    "name": "ગુજરાતી",
    "dir": "ltr"
  },
  "ht": {
    "name": "Haitian Creole",
    "dir": "ltr"
  },
  "ha": {
    "name": "Hausa",
    "dir": "ltr"
  },
  "haw": {
    "name": "ʻŌlelo Hawaiʻi",
    "dir": "ltr"
  },
  "he": {
    "name": "עברית",
    "dir": "rtl"
  },
  "hmn": {
    "name": "Hmong",
    "dir": "ltr"
  },
  "hu": {
    "name": "magyar",
    "dir": "ltr"
  },
  "is": {
    "name": "íslenska",
    "dir": "ltr"
  },
  "ig": {
    "name": "Igbo",
    "dir": "ltr"
  },
  "ilo": {
    "name": "Iloko",
    "dir": "ltr"
  },
  "id": {
    "name": "Indonesia",
    "dir": "ltr"
  },
  "ga": {
    "name": "Gaeilge",
    "dir": "ltr"
  },
  "it": {
    "name": "italiano",
    "dir": "ltr"
  },
  "ja": {
    "name": "日本語",
    "dir": "ltr"
  },
  "jv": {
    "name": "Jawa",
    "dir": "ltr"
  },
  "kn": {
    "name": "ಕನ್ನಡ",
    "dir": "ltr"
  },
  "kk": {
    "name": "қазақ тілі",
    "dir": "ltr"
  },
  "km": {
    "name": "ខ្មែរ",
    "dir": "ltr"
  },
  "rw": {
    "name": "Ikinyarwanda",
    "dir": "ltr"
  },
  "gom": {
    "name": "कोंकणी",
    "dir": "ltr"
  },
  "ko": {
    "name": "한국어",
    "dir": "ltr"
  },
  "kri": {
    "name": "Krio",
    "dir": "ltr"
  },
  "ku": {
    "name": "kurdî (kurmancî)",
    "dir": "ltr"
  },
  "ckb": {
    "name": "کوردیی ناوەندی",
    "dir": "rtl"
  },
  "ky": {
    "name": "кыргызча",
    "dir": "ltr"
  },
  "lo": {
    "name": "ລາວ",
    "dir": "ltr"
  },
  "la": {
    "name": "Latin",
    "dir": "ltr"
  },
  "lv": {
    "name": "latviešu",
    "dir": "ltr"
  },
  "ln": {
    "name": "lingála",
    "dir": "ltr"
  },
  "lt": {
    "name": "lietuvių",
    "dir": "ltr"
  },
  "lg": {
    "name": "Luganda",
    "dir": "ltr"
  },
  "lb": {
    "name": "Lëtzebuergesch",
    "dir": "ltr"
  },
  "mk": {
    "name": "македонски",
    "dir": "ltr"
  },
  "mai": {
    "name": "मैथिली",
    "dir": "ltr"
  },
  "mg": {
    "name": "Malagasy",
    "dir": "ltr"
  },
  "ms": {
    "name": "Melayu",
    "dir": "ltr"
  },
  "ml": {
    "name": "മലയാളം",
    "dir": "ltr"
  },
  "mt": {
    "name": "Malti",
    "dir": "ltr"
  },
  "mi": {
    "name": "Māori",
    "dir": "ltr"
  },
  "mr": {
    "name": "मराठी",
    "dir": "ltr"
  },
  "mni-Mtei": {
    "name": "মৈতৈলোন্ (মীতৈ ময়েক)",
    "dir": "ltr"
  },
  "lus": {
    "name": "Mizo",
    "dir": "ltr"
  },
  "mn": {
    "name": "монгол",
    "dir": "ltr"
  },
  "my": {
    "name": "မြန်မာ",
    "dir": "ltr"
  },
  "ne": {
    "name": "नेपाली",
    "dir": "ltr"
  },
  "no": {
    "name": "norsk",
    "dir": "ltr"
  },
  "or": {
    "name": "ଓଡ଼ିଆ",
    "dir": "ltr"
  },
  "om": {
    "name": "Oromoo",
    "dir": "ltr"
  },
  "ps": {
    "name": "پښتو",
    "dir": "rtl"
  },
  "fa": {
    "name": "فارسی",
    "dir": "rtl"
  },
  "pl": {
    "name": "polski",
    "dir": "ltr"
  },
  "pt": {
    "name": "português",
    "dir": "ltr"
  },
  "pa": {
    "name": "ਪੰਜਾਬੀ",
    "dir": "ltr"
  },
  "qu": {
    "name": "Runasimi",
    "dir": "ltr"
  },
  "ro": {
    "name": "română",
    "dir": "ltr"
  },
  "ru": {
    "name": "русский",
    "dir": "ltr"
  },
  "sm": {
    "name": "Samoan",
    "dir": "ltr"
  },
  "sa": {
    "name": "संस्कृत भाषा",
    "dir": "ltr"
  },
  "gd": {
    "name": "Gàidhlig",
    "dir": "ltr"
  },
  "nso": {
    "name": "Sesotho sa Leboa",
    "dir": "ltr"
  },
  "sr": {
    "name": "српски",
    "dir": "ltr"
  },
  "st": {
    "name": "Sesotho",
    "dir": "ltr"
  },
  "sn": {
    "name": "chiShona",
    "dir": "ltr"
  },
  "sd": {
    "name": "سنڌي",
    "dir": "rtl"
  },
  "si": {
    "name": "සිංහල",
    "dir": "ltr"
  },
  "sk": {
    "name": "slovenčina",
    "dir": "ltr"
  },
  "sl": {
    "name": "slovenščina",
    "dir": "ltr"
  },
  "so": {
    "name": "Soomaali",
    "dir": "ltr"
  },
  "es": {
    "name": "español",
    "dir": "ltr"
  },
  "su": {
    "name": "Basa Sunda",
    "dir": "ltr"
  },
  "sw": {
    "name": "Kiswahili",
    "dir": "ltr"
  },
  "sv": {
    "name": "svenska",
    "dir": "ltr"
  },
  "tg": {
    "name": "тоҷикӣ",
    "dir": "ltr"
  },
  "ta": {
    "name": "தமிழ்",
    "dir": "ltr"
  },
  "tt": {
    "name": "татар",
    "dir": "ltr"
  },
  "te": {
    "name": "తెలుగు",
    "dir": "ltr"
  },
  "th": {
    "name": "ไทย",
    "dir": "ltr"
  },
  "ti": {
    "name": "ትግርኛ",
    "dir": "ltr"
  },
  "ts": {
    "name": "Tsonga",
    "dir": "ltr"
  },
  "tr": {
    "name": "Türkçe",
    "dir": "ltr"
  },
  "tk": {
    "name": "türkmen dili",
    "dir": "ltr"
  },
  "ak": {
    "name": "Akan",
    "dir": "ltr"
  },
  "uk": {
    "name": "українська",
    "dir": "ltr"
  },
  "ur": {
    "name": "اردو",
    "dir": "rtl"
  },
  "ug": {
    "name": "ئۇيغۇرچە",
    "dir": "rtl"
  },
  "uz": {
    "name": "o‘zbek",
    "dir": "ltr"
  },
  "vi": {
    "name": "Tiếng Việt",
    "dir": "ltr"
  },
  "cy": {
    "name": "Cymraeg",
    "dir": "ltr"
  },
  "xh": {
    "name": "IsiXhosa",
    "dir": "ltr"
  },
  "yi": {
    "name": "ייִדיש",
    "dir": "rtl"
  },
  "yo": {
    "name": "Èdè Yorùbá",
    "dir": "ltr"
  },
  "zu": {
    "name": "isiZulu",
    "dir": "ltr"
  }
};
const KINDNESS_LOCALE_DATA = Object.create(null);
