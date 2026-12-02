const slinda27Art = import.meta.glob<{ default: { url: string } }>('../assets/slinda27-players/*.png.asset.json', { eager: true });
const sswmsw26Art = import.meta.glob<{ default: { url: string } }>('../assets/sswmsw26-players/*.png.asset.json', { eager: true });
const aswstw26Art = import.meta.glob<{ default: { url: string } }>('../assets/aswstw26-players/*.png.asset.json', { eager: true });
const mrwbhw25Art = import.meta.glob<{ default: { url: string } }>('../assets/mrwbhw25-players/*.png.asset.json', { eager: true });
const ggmie24Art = import.meta.glob<{ default: { url: string } }>('../assets/ggmie24-players/*.png.asset.json', { eager: true });
const engaus24Rank2Art = import.meta.glob<{ default: { url: string } }>('../assets/engaus24-rank2-players/*.png.asset.json', { eager: true });
const engaus24Art = import.meta.glob<{ default: { url: string } }>('../assets/engaus24-players/*.png.asset.json', { eager: true });
const dvsw24Art = import.meta.glob<{ default: { url: string } }>('../assets/dvsw24-players/*.png.asset.json', { eager: true });
const dvsw24Rank2Art = import.meta.glob<{ default: { url: string } }>('../assets/dvsw24-rank2-players/*.png.asset.json', { eager: true });
const pakwslw23Art = import.meta.glob<{ default: { url: string } }>('../assets/pakwslw23-players/*.png.asset.json', { eager: true });
const indapks23Art = import.meta.glob<{ default: { url: string } }>('../assets/indapks23-players/*.png.asset.json', { eager: true });
const bhwasw22Art = import.meta.glob<{ default: { url: string } }>('../assets/bhwasw22-players/*.png.asset.json', { eager: true });
import femaleSilhouette from '@/assets/player-silhouette.png.asset.json';
const dvmie22Art = import.meta.glob<{ default: { url: string } }>('../assets/dvmie22-players/*.png.asset.json', { eager: true });
import { playerPhoto } from './player-presentation';
const auseng21Art = import.meta.glob<{ default: { url: string } }>('../assets/auseng21-players/*.png.asset.json', { eager: true });
import { HBWSTW21_PORTRAITS } from './hbwstw21-owner-reference';
const aswmrw20Art = import.meta.glob<{ default: { url: string } }>('../assets/aswmrw20-players/*.png.asset.json', { eager: true });
const hbwstw21Art = import.meta.glob<{ default: { url: string } }>('../assets/hbwstw21-players/*.png.asset.json', { eager: true });
const sswpsw21Art = import.meta.glob<{ default: { url: string } }>('../assets/sswpsw21-players/*.png.asset.json', { eager: true });
const utteme19Art = import.meta.glob<{ default: { url: string } }>('../assets/utteme19-players/*.png.asset.json', { eager: true });
const utteme19Names: Record<string,string> = {'J Clarke':'j-clarke','S Hetmyer':'s-hetmyer','A Hales':'a-hales','F Zaman':'f-zaman','F Ashraf':'f-ashraf','D Wiese':'d-wiese','T Mills':'t-mills','T Boult':'t-boult','H Razzaq':'h-razzaq','A Majid':'a-majid','S Khan':'s-khan'};
const utteme19RankTwoArt = import.meta.glob<{ default: { url: string } }>('../assets/utteme19-rank2-players/*.png.asset.json', { eager: true });
const utteme19RankTwoNames: Record<string,string> = {'K Perera':'k-perera','C Green':'c-green','I Ahmed':'i-ahmed'};
const art = import.meta.glob<{ default: { url: string } }>(
  "../assets/ind-players/*-full.png.asset.json",
  { eager: true },
);
const hbwpswArt = import.meta.glob<{ default: { url: string } }>(
  '../assets/hbwpsw19-players/*.png.asset.json', { eager: true },
);
const hbwpswAliases: Record<string, string> = {
  'L Lee': 'l-lee', 'Lizelle Lee': 'l-lee', 'M Green': 'm-green', 'Maddy Green': 'm-green',
  'H Graham': 'h-graham', 'Heather Graham': 'h-graham', 'S Devine': 's-devine', 'Sophie Devine': 's-devine',
  'C Henry': 'c-henry', 'Chinelle Henry': 'c-henry', 'N Carey': 'n-carey', 'Nicola Carey': 'n-carey',
  'A King': 'a-king', 'Alana King': 'a-king', 'L Smith': 'l-smith', 'Linsey Smith': 'l-smith',
};
const nzind15Art = import.meta.glob<{ default: { url: string } }>(
  "../assets/nzind15-players/*.png.asset.json",
  { eager: true },
);
const nzind15Aliases: Record<string, string> = {
  "I Kishan": "i-kishan",
  "M Siraj": "m-siraj",
  "Y Thakur": "y-thakur",
  "M Fisher": "m-fisher",
};
import mitchell from "@/assets/live-portraits/daryl-mitchell.png";
const liveArt = import.meta.glob<{ default: { url: string } }>(
  "../assets/live-portraits/*.png.asset.json",
  { eager: true },
);
const sswArt = import.meta.glob<{ default: { url: string } }>(
  "../assets/ssw-players/*.png.asset.json",
  { eager: true },
);
const sswAliases: Record<string, string> = {
  "G Voll": "g-voll",
  "A Kerr": "a-kerr",
  "A Gardner": "a-gardner",
  "E Perry": "e-perry",
  "De Klerk": "de-klerk",
  "L Bell": "l-bell",
};
const ylsArt = import.meta.glob<{ default: { url: string } }>(
  "../assets/yls-players/*.png.asset.json",
  { eager: true },
);
const ylsAliases: Record<string, string> = {
  "A Gous": "a-gous",
  "S Hetmyer": "s-hetmyer",
  "R Powell": "r-powell",
  "J Vince": "j-vince",
  "J Holder": "j-holder",
  "K Mayers": "k-mayers",
  "D Shanaka": "d-shanaka",
  "K Janat": "k-janat",
  "T Boult": "t-boult",
  "H Viljoen": "h-viljoen",
};
const liveAliases: Record<string, string> = {
  "Will Young": "will-young",
  "W Young": "will-young",
  "A Patel": "axar-patel",
  "A Nabi": "auqib-nabi",
  "Rohit Sharma": "rohit-sharma",
  "Shreyas Iyer": "shreyas-iyer",
  "Henry Nicholls": "henry-nicholls",
  "KL Rahul": "kl-rahul",
  "Naman Dhir": "naman-dhir",
  "N Dhir": "naman-dhir",
  "Auqib Nabi": "auqib-nabi",
  "Axar Patel": "axar-patel",
  "G Voll": "g-voll",
  "A Kerr": "a-kerr",
  "A Gardner": "a-gardner",
  "E Perry": "e-perry",
  "De Klerk": "de-klerk",
  "L Bell": "l-bell",
};
const aliases: Record<string, string> = {
  "Tim Seifert": "t-seifert",
  "Virat Kohli": "v-kohli",
  "Shubman Gill": "s-gill",
  "Glenn Phillips": "g-phillips",
  "Mitchell Santner": "m-santner",
  "Anshul Kamboj": "a-kamboj",
  "Arshdeep Singh": "a-singh",
  "Blair Tickner": "b-tickner",
  "Kyle Jamieson": "k-jamieson",
  "Jacob Duffy": "j-duffy",
  "Gurnoor Brar": "g-brar",
  "Tom Latham": "t-latham",
  "Nathan Smith": "n-smith",
};
/** Existing transparent photographs only; never synthesize or alter a player's face. */
const pkaArt = import.meta.glob<{ default: { url: string } }>(
  "../assets/pka-players/*.png.asset.json",
  { eager: true },
);
const pkaAliases: Record<string, string> = {
  "K Bhurtel": "k-bhurtel",
  "Y Samra": "y-samra",
  "M Hasan": "m-hasan",
  "D Lakshan": "d-lakshan",
  "C Karunaratne": "c-karunaratne",
  "S Kami": "s-kami",
  "M Watt": "m-watt",
};
const cwrArt = import.meta.glob<{ default: { url: string } }>(
  "../assets/cwr-players/*.png.asset.json",
  { eager: true },
);
const cwrAliases: Record<string, string> = {
  "K Mishara": "k-mishara",
  "S Raza": "s-raza",
  "K KC": "k-kc",
  "S Arachchige": "s-arachchige",
  "R Dhakal": "r-dhakal",
};
const abaArt = import.meta.glob<{ default: { url: string } }>(
  "../assets/aba-players/*.png.asset.json",
  { eager: true },
);
const abaAliases: Record<string, string> = {
  "K Perera": "k-perera",
  "A Hales": "a-hales",
  "T Kohler-Cadmore": "t-kohler-cadmore",
  "A Russell": "a-russell",
  "R Gleeson": "r-gleeson",
  "S Irshad": "s-irshad",
  "A Joseph": "a-joseph",
};
const uttArt = import.meta.glob<{ default: { url: string } }>(
  "../assets/utt-players/*.png.asset.json",
  { eager: true },
);
const uttAliases: Record<string, string> = {
  "P Salt": "p-salt",
  "J Clarke": "j-clarke",
  "F Zaman": "f-zaman",
  "S Farhan": "s-farhan",
  "S Rutherford": "s-rutherford",
  "M Waseem": "m-waseem",
  "F Ashraf": "f-ashraf",
  "A Omarzai": "a-omarzai",
  "N Shah": "n-shah",
  "A Afridi": "a-afridi",
};
const mswNov6Art = import.meta.glob<{ default: { url: string } }>(
  "../assets/msw-nov6-players/*.png.asset.json",
  { eager: true },
);
const mswNov6Aliases: Record<string, string> = {
  "A Jones": "a-jones",
  "M Lanning": "m-lanning",
  "A Sutherland": "a-sutherland",
  "C Dean": "c-dean",
  "D Gibson": "d-gibson",
};
const uabArt = import.meta.glob<{ default: { url: string } }>(
  "../assets/uab-players/*.png.asset.json",
  { eager: true },
);
const uabAliases: Record<string, string> = {
  "A Fletcher": "a-fletcher",
  "A Donald": "a-donald",
  "S Khan": "s-khan",
  "K Pollard": "k-pollard",
  "C Green": "c-green",
  "S Narine": "s-narine",
  "M Amir": "m-amir",
  "M Wasim": "m-wasim",
  "D Chameera": "d-chameera",
  "Afzal Khan": "aayan-afzal-khan",
};
/** Every saved photo in any *-players folder, keyed by "initial surname" (file a-fletcher → "a fletcher"). */
const allArt = import.meta.glob<{ default: { url: string } }>(
  "../assets/*-players/*.png.asset.json",
  { eager: true },
);
const shortKey = (n: string) => {
  const w = n
    .toLowerCase()
    .replace(/[^a-z\s-]/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean);
  return w.length > 1 ? `${w[0]![0]} ${w.slice(1).join(" ")}` : (w[0] ?? "");
};
const autoIndex = new Map<string, string>();
for (const [path, mod] of Object.entries(allArt)) {
  if (!playerPhoto(mod.default.url) || (path.includes('/slinda27-players/') || path.includes('/aswstw26-players/') || path.includes('/sswmsw26-players/') || path.includes('/mrwbhw25-players/') || path.includes('/ggmie24-players/') || path.includes('/engaus24-players/') || path.includes('/engaus24-rank2-players/') || path.includes('/dvsw24-rank2-players/') || path.includes('/dvsw24-players/') || path.includes('/auseng21-players/') || path.includes('/dvmie22-players/') || path.includes('/bhwasw22-players/') || path.includes('/indapks23-players/') || path.includes('/adkrdv02-players/'))) continue;
  const file = path
    .split("/")
    .pop()!
    .replace(/(-full)?\.png\.asset\.json$/, "");
  const key = shortKey(file.replace(/-/g, " "));
  if (!autoIndex.has(key)) autoIndex.set(key, mod.default.url);
}
export function playerPortrait(name: string, playerId?: string) {
  return playerPhoto(resolvePortrait(name, playerId));
}
function resolvePortrait(name: string, playerId?: string) {
  if (playerId?.startsWith('adkrdv02-')) {
    // Same faces as the supplied ADKR–DV screenshots; N Khan shows a silhouette in the source.
    const file = ({ 'A Fletcher': 'uab-players/a-fletcher', 'F Allen': 'adkrdv02-players/f-allen', 'B Azam': 'dvsw24-players/b-azam', 'S Hetmyer': 'yls-players/s-hetmyer', 'J Holder': 'yls-players/j-holder', 'M Ali': 'adkrdv02-players/m-ali', 'S Narine': 'uab-players/s-narine', 'S Khan': 'uab-players/s-khan', 'A Russell': 'aba-players/a-russell', 'T Curran': 'dvsw24-players/t-curran', 'Q Ahmad': 'adkrdv02-players/q-ahmad' } as Record<string, string>)[name];
    return file ? allArt[`../assets/${file}.png.asset.json`]?.default.url : undefined;
  }
  if (playerId?.startsWith('engaus02-p')) {
    // Reuse original faces from earlier ENG–AUS screenshots; J Davies and H Crocombe show silhouettes in the source.
    const file = ({ 'S Harper': 'auseng21-players/s-harper', 'M Marsh': 'engaus24-players/m-marsh', 'S Curran': 'engaus24-players/s-curran', 'J Overton': 'engaus24-rank2-players/j-overton', 'L Dawson': 'auseng21-players/l-dawson', 'A Zampa': 'auseng21-players/a-zampa', 'A Rashid': 'engaus24-players/a-rashid', 'R Meredith': 'engaus24-players/r-meredith', 'S Johnson': 'auseng15-players/s-johnson' } as Record<string, string>)[name];
    return file ? allArt[`../assets/${file}.png.asset.json`]?.default.url : undefined;
  }
  if (playerId?.startsWith('mrwbhw01-p')) {
    // Reuse the same original faces from earlier MR-W/BH-W screenshots; Redmayne, Webb and Stafford show silhouettes in the source.
    const file = ({ 'G Wareham': 'mrwbhw25-players/g-wareham', 'H Matthews': 'mrwbhw25-players/h-matthews', 'C Knott': 'mrwbhw25-players/c-knott', 'G Harris': 'mrwbhw25-players/g-harris', 'L Hamilton': 'mrwbhw25-players/l-hamilton', 'S Molineux': 'mrwbhw25-players/s-molineux', 'D Dottin': 'mrwssw15-players/d-dottin', 'C Tryon': 'mrwssw15-players/c-tryon' } as Record<string, string>)[name];
    return file ? allArt[`../assets/${file}.png.asset.json`]?.default.url : undefined;
  }
  if (playerId?.startsWith('engaus27-p')) {
    // Reuse the same original faces from earlier ENG–AUS screenshots; M Owen, J Coles and J Davies have none yet.
    const file = ({ 'J Cox': 'auseng15-players/j-cox', 'S Harper': 'auseng21-players/s-harper', 'M Marsh': 'engaus24-players/m-marsh', 'A Donald': 'engaus24-players/a-donald-clean', 'S Curran': 'engaus24-players/s-curran', 'J Overton': 'engaus24-rank2-players/j-overton', 'L Dawson': 'auseng21-players/l-dawson', 'R Meredith': 'engaus24-players/r-meredith' } as Record<string, string>)[name];
    return file ? allArt[`../assets/${file}.png.asset.json`]?.default.url : undefined;
  }
  if (playerId?.startsWith('slinda27-p')) return slinda27Art[`../assets/slinda27-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url;
  if (playerId?.startsWith('sswmsw26-p')) {
    // The supplied original shows silhouettes for Stalenberg, McKenna, Day and Prestwidge.
    const file = name.toLowerCase().replaceAll(' ', '-');
    return sswmsw26Art[`../assets/sswmsw26-players/${file}.png.asset.json`]?.default.url ?? sswpsw21Art[`../assets/sswpsw21-players/${file}.png.asset.json`]?.default.url;
  }
  if (playerId?.startsWith('aswstw26-p')) {
    return aswstw26Art[`../assets/aswstw26-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url;
  }
  if (playerId?.startsWith('mrwbhw25-p')) {
    return mrwbhw25Art[`../assets/mrwbhw25-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url;
  }
  if (playerId?.startsWith('ggmie24-p')) {
    return ggmie24Art[`../assets/ggmie24-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url;
  }
  if (playerId?.startsWith('engaus24-r2-p')) {
    if (name === 'H Crocombe') return undefined;
    const file = name === 'A Donald' ? 'a-donald-clean' : name.toLowerCase().replaceAll(' ', '-');
    return engaus24Rank2Art[`../assets/engaus24-rank2-players/${file}.png.asset.json`]?.default.url ?? engaus24Art[`../assets/engaus24-players/${file}.png.asset.json`]?.default.url;
  }
  if (playerId?.startsWith('engaus24-p')) {
    if (name === 'H Crocombe') return undefined;
    const file = name === 'A Donald' ? 'a-donald-clean' : name.toLowerCase().replaceAll(' ', '-');
    return engaus24Art[`../assets/engaus24-players/${file}.png.asset.json`]?.default.url;
  }
  if (playerId?.startsWith('dvsw24-r2-p')) {
    const file = name.toLowerCase().replaceAll(' ', '-');
    return dvsw24Rank2Art[`../assets/dvsw24-rank2-players/${file}.png.asset.json`]?.default.url ?? dvsw24Art[`../assets/dvsw24-players/${file}.png.asset.json`]?.default.url;
  }
  if (playerId?.startsWith('dvsw24-p')) return dvsw24Art[`../assets/dvsw24-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url;
  if (playerId?.startsWith('pakwslw23-p')) return pakwslw23Art[`../assets/pakwslw23-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url;
  if (playerId?.startsWith('indapks23-p')) return indapks23Art[`../assets/indapks23-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url;
  if (playerId?.startsWith('bhwasw22-r2-p')) return bhwasw22Art[`../assets/bhwasw22-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url ?? femaleSilhouette.url;
  if (playerId?.startsWith('bhwasw22-p')) return bhwasw22Art[`../assets/bhwasw22-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url ?? femaleSilhouette.url;
  if (playerId?.startsWith('dvmie22-r2-p')) {
    // The supplied original shows a silhouette for this exact player.
    if (name === 'K Taneer') return undefined;
    return dvmie22Art[`../assets/dvmie22-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url;
  }
  if (playerId?.startsWith('dvmie22-p')) return dvmie22Art[`../assets/dvmie22-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url;
  if (playerId?.startsWith('auseng21-p')) {
    const file = name === 'J Edwards' ? 'j-edwards-clean' : name.toLowerCase().replaceAll(' ', '-');
    return auseng21Art[`../assets/auseng21-players/${file}.png.asset.json`]?.default.url;
  }
  if (playerId?.startsWith('hbwstw21-p')) {
    const key = HBWSTW21_PORTRAITS[name];
    return key ? hbwstw21Art[`../assets/hbwstw21-players/${key}.png.asset.json`]?.default.url : undefined;
  }
  if (playerId?.startsWith('sswpsw21-p')) {
    const own = sswpsw21Art[`../assets/sswpsw21-players/${name.toLowerCase().replaceAll(' ', '-')}.png.asset.json`]?.default.url;
    if (own) return own;
  }
  if (playerId?.startsWith('aswmrw20-p')) {
    const key=name.toLowerCase().replaceAll(' ', '-');
    return aswmrw20Art[`../assets/aswmrw20-players/${key}.png.asset.json`]?.default.url;
  }
  if (playerId?.startsWith('utteme19-r2-p')) {
    const key=utteme19RankTwoNames[name];
    if(key) return utteme19RankTwoArt[`../assets/utteme19-rank2-players/${key}.png.asset.json`]?.default.url;
  }
  const uttemeKey = playerId?.startsWith('utteme19-') ? utteme19Names[name] : undefined;
  if (uttemeKey) return utteme19Art[`../assets/utteme19-players/${uttemeKey}.png.asset.json`]?.default.url;
  return playerPhoto(explicitPortrait(name)) ?? autoIndex.get(shortKey(name)) ?? sourcePortrait(name);
}
const sourceArt = import.meta.glob<{ default: { url: string } }>(
  "../assets/source-players/*.png.asset.json",
  { eager: true },
);
const sourceNames = Object.keys(sourceArt).filter(path => playerPhoto(sourceArt[path]?.default.url)).map((path) => ({
  path,
  name: path.split("/").at(-1)?.replace(".png.asset.json", "") ?? "",
}));
/** Original source bytes are fallback-only; never replace locked screenshot portraits. */
function sourcePortrait(name: string) {
  const key = name.toLowerCase().replace(/[^a-z]/g, "");
  const exact = sourceNames.find((item) => item.name === key);
  if (exact) return sourceArt[exact.path]?.default.url;
  const parts = name.toLowerCase().split(/\s+/).filter(Boolean);
  const first = parts[0];
  const last = parts.at(-1);
  if (!first || !last || parts.length < 2) return undefined;
  const matches = sourceNames.filter(
    (item) => item.name.startsWith(first[0] ?? "") && item.name.endsWith(last),
  );
  return matches.length === 1 && matches[0] ? sourceArt[matches[0].path]?.default.url : undefined;
}
function explicitPortrait(name: string) {
  const hbwKey = hbwpswAliases[name];
  if (hbwKey) return hbwpswArt[`../assets/hbwpsw19-players/${hbwKey}.png.asset.json`]?.default.url;
  const nzKey = nzind15Aliases[name];
  if (nzKey) return nzind15Art[`../assets/nzind15-players/${nzKey}.png.asset.json`]?.default.url;
  const sswKey = sswAliases[name];
  if (sswKey) return sswArt[`../assets/ssw-players/${sswKey}.png.asset.json`]?.default.url;
  const uabKey = uabAliases[name];
  if (uabKey) return uabArt[`../assets/uab-players/${uabKey}.png.asset.json`]?.default.url;
  const mswKey = mswNov6Aliases[name];
  if (mswKey) return mswNov6Art[`../assets/msw-nov6-players/${mswKey}.png.asset.json`]?.default.url;
  const uttKey = uttAliases[name];
  if (uttKey) return uttArt[`../assets/utt-players/${uttKey}.png.asset.json`]?.default.url;
  const abaKey = abaAliases[name];
  if (abaKey) return abaArt[`../assets/aba-players/${abaKey}.png.asset.json`]?.default.url;
  const cwrKey = cwrAliases[name];
  if (cwrKey) return cwrArt[`../assets/cwr-players/${cwrKey}.png.asset.json`]?.default.url;
  const pkaKey = pkaAliases[name];
  if (pkaKey) return pkaArt[`../assets/pka-players/${pkaKey}.png.asset.json`]?.default.url;
  const ylsKey = ylsAliases[name];
  if (ylsKey) return ylsArt[`../assets/yls-players/${ylsKey}.png.asset.json`]?.default.url;
  if (name === "Daryl Mitchell") return mitchell;
  const liveKey = liveAliases[name];
  if (liveKey) return liveArt[`../assets/live-portraits/${liveKey}.png.asset.json`]?.default.url;
  const key = aliases[name];
  return key ? art[`../assets/ind-players/${key}-full.png.asset.json`]?.default.url : undefined;
}
