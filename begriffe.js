// Begriffe des Almanachs, wortgleich mit der iOS-App.
export const VORHABEN = {
  heirat: {"name": "Heiraten", "zeichen": "嫁娶"},
  umzug: {"name": "Umziehen", "zeichen": "移徙"},
  reise: {"name": "Verreisen", "zeichen": "出行"},
  eroeffnung: {"name": "Geschäft eröffnen", "zeichen": "开市"},
  vertrag: {"name": "Vertrag schließen", "zeichen": "立券"},
  handel: {"name": "Kaufen, verkaufen", "zeichen": "交易"},
  bauen: {"name": "Bauen, renovieren", "zeichen": "动土"},
  reparieren: {"name": "Ausbessern", "zeichen": "修填"},
  abriss: {"name": "Entrümpeln", "zeichen": "拆卸"},
  arzt: {"name": "Behandlung", "zeichen": "求医"},
  haare: {"name": "Haare schneiden", "zeichen": "剃头"},
  putzen: {"name": "Großputz", "zeichen": "扫舍"},
  lernen: {"name": "Lernen beginnen", "zeichen": "入学"},
  job: {"name": "Stelle antreten", "zeichen": "上任"},
  treffen: {"name": "Freunde treffen", "zeichen": "会友"},
  andacht: {"name": "Andacht, Ahnen", "zeichen": "祭祀"},
  pflanzen: {"name": "Pflanzen, säen", "zeichen": "栽种"},
  bestattung: {"name": "Bestattung", "zeichen": "安葬"},
  streit: {"name": "Rechtsstreit", "zeichen": "词讼"}
};
export const TAGESARTEN = [
  {"zeichen": "建", "name": "Gründung", "sinn": "Ein Tag für Anfänge und Vorstöße.", "gut": ["job", "reise", "treffen", "vertrag"], "schlecht": ["bauen", "bestattung", "abriss"]},
  {"zeichen": "除", "name": "Reinigung", "sinn": "Altes geht, Platz entsteht.", "gut": ["putzen", "arzt", "haare", "abriss"], "schlecht": ["job", "eroeffnung"]},
  {"zeichen": "满", "name": "Fülle", "sinn": "Vorhandenes mehrt sich, Gutes wie Lasten.", "gut": ["eroeffnung", "handel", "andacht", "putzen"], "schlecht": ["arzt", "bauen", "job", "pflanzen"]},
  {"zeichen": "平", "name": "Ausgleich", "sinn": "Ein ruhiger Tag zum Glätten und Ordnen.", "gut": ["reparieren", "andacht"], "schlecht": ["umzug", "eroeffnung", "pflanzen"]},
  {"zeichen": "定", "name": "Festigung", "sinn": "Was heute beschlossen wird, soll halten.", "gut": ["heirat", "vertrag", "handel", "lernen", "andacht"], "schlecht": ["reise", "streit", "arzt"]},
  {"zeichen": "执", "name": "Zugriff", "sinn": "Festhalten und zu Ende bringen.", "gut": ["vertrag", "bauen", "heirat", "andacht"], "schlecht": ["umzug", "reise", "eroeffnung"]},
  {"zeichen": "破", "name": "Bruch", "sinn": "Nur gut, um etwas zu beenden.", "gut": ["abriss", "arzt"], "schlecht": ["heirat", "vertrag", "umzug", "reise", "eroeffnung"]},
  {"zeichen": "危", "name": "Vorsicht", "sinn": "Langsam machen, nichts wagen.", "gut": ["andacht", "abriss"], "schlecht": ["reise", "umzug", "heirat", "bestattung"]},
  {"zeichen": "成", "name": "Gelingen", "sinn": "Der stärkste Tag für große Vorhaben.", "gut": ["heirat", "umzug", "eroeffnung", "reise", "vertrag", "bauen", "lernen", "pflanzen"], "schlecht": ["streit"]},
  {"zeichen": "收", "name": "Ernte", "sinn": "Einholen, was gewachsen ist.", "gut": ["handel", "vertrag", "lernen", "heirat"], "schlecht": ["reise", "bestattung"]},
  {"zeichen": "开", "name": "Öffnung", "sinn": "Türen stehen offen.", "gut": ["eroeffnung", "job", "lernen", "reise", "bauen", "handel", "arzt"], "schlecht": ["bestattung", "streit"]},
  {"zeichen": "闭", "name": "Abschluss", "sinn": "Schließen, füllen, ruhen lassen.", "gut": ["reparieren", "bestattung", "andacht"], "schlecht": ["eroeffnung", "reise", "arzt", "heirat"]}
];
export const TIERE = ["Ratte", "Büffel", "Tiger", "Hase", "Drache", "Schlange", "Pferd", "Ziege", "Affe", "Hahn", "Hund", "Schwein"];
export const TIERE_GENITIV = ["Ratte", "Büffels", "Tigers", "Hasen", "Drachen", "Schlange", "Pferdes", "Ziege", "Affen", "Hahns", "Hundes", "Schweins"];
export const TIERE_ARTIKEL = ["der", "des", "des", "des", "des", "der", "des", "der", "des", "des", "des", "des"];
export const GEISTER = ["Grüner Drache", "Helle Halle", "Himmelsstrafe", "Roter Vogel", "Goldene Truhe", "Himmelstugend", "Weißer Tiger", "Jadehalle", "Himmelskerker", "Schwarzer Krieger", "Schicksalslenker", "Haken"];
export const ABSCHNITTE = [["Frühlings-Tagundnachtgleiche", "春分"], ["Klar und hell", "清明"], ["Kornregen", "谷雨"], ["Sommeranfang", "立夏"], ["Kleine Reife", "小满"], ["Grannenkorn", "芒种"], ["Sommersonnenwende", "夏至"], ["Kleine Hitze", "小暑"], ["Große Hitze", "大暑"], ["Herbstanfang", "立秋"], ["Ende der Hitze", "处暑"], ["Weißer Tau", "白露"], ["Herbst-Tagundnachtgleiche", "秋分"], ["Kalter Tau", "寒露"], ["Reiffall", "霜降"], ["Winteranfang", "立冬"], ["Kleiner Schnee", "小雪"], ["Großer Schnee", "大雪"], ["Wintersonnenwende", "冬至"], ["Kleine Kälte", "小寒"], ["Große Kälte", "大寒"], ["Frühlingsanfang", "立春"], ["Regenwasser", "雨水"], ["Erwachen der Insekten", "惊蛰"]];
export const GEISTER_ZEICHEN = ["青龙", "明堂", "天刑", "朱雀", "金匮", "天德", "白虎", "玉堂", "天牢", "玄武", "司命", "勾陈"];
export const TIERE_ZEICHEN = ["鼠", "牛", "虎", "兔", "龙", "蛇", "马", "羊", "猴", "鸡", "狗", "猪"];
export const MONDHAEUSER = [["角", "Horn"], ["亢", "Hals"], ["氐", "Wurzel"], ["房", "Kammer"], ["心", "Herz"], ["尾", "Schwanz"], ["箕", "Worfel"], ["斗", "Scheffel"], ["牛", "Büffel"], ["女", "Frau"], ["虚", "Leere"], ["危", "Dach"], ["室", "Zimmer"], ["壁", "Wand"], ["奎", "Beine"], ["娄", "Band"], ["胃", "Magen"], ["昴", "Plejaden"], ["毕", "Netz"], ["觜", "Schnabel"], ["参", "Drei Sterne"], ["井", "Brunnen"], ["鬼", "Geister"], ["柳", "Weide"], ["星", "Stern"], ["张", "Bogen"], ["翼", "Flügel"], ["轸", "Wagen"]];
export const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export const WOCHENTAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
