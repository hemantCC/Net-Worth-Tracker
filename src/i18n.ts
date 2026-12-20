/**
 * Tiny i18n: English keys with per-language overrides, no package needed.
 * shortcut: untranslated keys fall back to English; grow the table as needed.
 */
export type Lang = "en" | "fr" | "hi" | "zh";

export const languages: Array<{ code: Lang; label: string }> = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "hi", label: "हिन्दी" },
  { code: "zh", label: "中文" },
];

type Entry = Partial<Record<Exclude<Lang, "en">, string>>;

const dict: Record<string, Entry> = {
  // Navigation
  Home: { fr: "Accueil", hi: "होम", zh: "首页" },
  Accounts: { fr: "Comptes", hi: "खाते", zh: "账户" },
  History: { fr: "Historique", hi: "इतिहास", zh: "历史" },
  "Retire Plan": { fr: "Plan de retraite", hi: "रिटायर प्लान", zh: "退休计划" },
  Settings: { fr: "Réglages", hi: "सेटिंग्स", zh: "设置" },
  "Net Worth": { fr: "Patrimoine net", hi: "नेट वर्थ", zh: "净值" },
  "Monthly Update": { fr: "Mise à jour mensuelle", hi: "मासिक अपडेट", zh: "每月更新" },

  // Common actions
  Save: { fr: "Enregistrer", hi: "सेव", zh: "保存" },
  Cancel: { fr: "Annuler", hi: "रद्द करें", zh: "取消" },
  Delete: { fr: "Supprimer", hi: "हटाएं", zh: "删除" },
  Edit: { fr: "Modifier", hi: "एडिट", zh: "编辑" },
  Back: { fr: "Retour", hi: "वापस", zh: "返回" },
  "Get started": { fr: "Commencer", hi: "शुरू करें", zh: "开始" },

  // Setup
  Welcome: { fr: "Bienvenue", hi: "स्वागत है", zh: "欢迎" },
  "Where do you live?": { fr: "Où habitez-vous ?", hi: "आप कहाँ रहते हैं?", zh: "您居住在哪里？" },
  "Yearly expenses (optional)": { fr: "Dépenses annuelles (facultatif)", hi: "सालाना खर्च (वैकल्पिक)", zh: "年度支出（可选）" },

  // Dashboard
  "Your net worth": { fr: "Votre patrimoine net", hi: "आपका नेट वर्थ", zh: "您的净值" },
  "Financial independence": { fr: "Indépendance financière", hi: "वित्तीय स्वतंत्रता", zh: "财务自由" },
  "Net worth over time": { fr: "Patrimoine net dans le temps", hi: "समय के साथ नेट वर्थ", zh: "净值走势" },
  "vs last month": { fr: "vs mois dernier", hi: "पिछले महीने से", zh: "较上月" },
  "Add your accounts to begin": { fr: "Ajoutez vos comptes pour commencer", hi: "शुरू करने के लिए खाते जोड़ें", zh: "添加账户即可开始" },

  // Accounts / wizard / update
  "Add account": { fr: "Ajouter un compte", hi: "खाता जोड़ें", zh: "添加账户" },
  "Update balances": { fr: "Mettre à jour les soldes", hi: "बैलेंस अपडेट करें", zh: "更新余额" },
  Asset: { fr: "Actif", hi: "संपत्ति", zh: "资产" },
  Debt: { fr: "Dette", hi: "ऋण", zh: "负债" },
  Name: { fr: "Nom", hi: "नाम", zh: "名称" },
  Type: { fr: "Type", hi: "प्रकार", zh: "类型" },
  "Save update": { fr: "Enregistrer la mise à jour", hi: "अपडेट सेव करें", zh: "保存更新" },
  "Record this month": { fr: "Enregistrer ce mois", hi: "इस महीने दर्ज करें", zh: "记录本月" },
  "Recorded months": { fr: "Mois enregistrés", hi: "दर्ज महीने", zh: "已记录月份" },
  "No months recorded yet": { fr: "Aucun mois enregistré", hi: "अभी कोई महीना दर्ज नहीं", zh: "尚未记录月份" },

  // Plan
  "To retire you need": { fr: "Pour prendre votre retraite, il vous faut", hi: "रिटायर के लिए आपको चाहिए", zh: "退休所需金额" },

  // Settings
  Theme: { fr: "Thème", hi: "थीम", zh: "主题" },
  Language: { fr: "Langue", hi: "भाषा", zh: "语言" },
  Currency: { fr: "Devise", hi: "मुद्रा", zh: "货币" },
  Country: { fr: "Pays", hi: "देश", zh: "国家/地区" },
  "Fresh start": { fr: "Repartir de zéro", hi: "नई शुरुआत", zh: "重新开始" },
};

export const translate = (lang: Lang, key: string): string =>
  lang === "en" ? key : dict[key]?.[lang] ?? key;
