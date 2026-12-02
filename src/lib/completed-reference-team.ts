import { referenceBaseId } from './reference-base-id';
import { slinda27Team } from './slinda27-owner-reference';
import { engaus27OwnerTeam } from './engaus27-owner-reference';
import { sswmsw26Team } from './sswmsw26-reference';
import { aswstw26OwnerTeam } from './aswstw26-owner-reference';
import { mrwbhw25OwnerTeam } from './mrwbhw25-owner-reference';
import { mrwbhw01OwnerTeam } from './mrwbhw01-owner-reference';
import { engaus02OwnerTeam } from './engaus02-owner-reference';
import { adkrdv02OwnerTeam } from './adkrdv02-owner-reference';
import { ggmie24OwnerTeam } from './ggmie24-owner-reference';
import { engaus24OwnerTeam } from './engaus24-owner-reference';
import { dvsw24OwnerTeam } from './dvsw24-owner-reference';
import { pakwslw23OwnerTeam } from './pakwslw23-owner-reference';
import { indapks23OwnerTeam } from './indapks23-owner-reference';
import { bhwasw22OwnerTeam, bhwasw22Rank2Team } from './bhwasw22-owner-reference';
import { dvmie22OwnerTeam } from './dvmie22-owner-reference';
import type { Contest, ContestEntry, PlayerScore } from "./contest-model";
import { lumFirstTeam } from "./lum-reference";
import { embFirstTeam } from "./emb-reference";
import { ajmFirstTeam } from "./ajm-reference";
import { indOdiFirstTeam } from "./ind-odi-reference";
import { stwFirstTeam } from "./stw-reference";
import { abdFirstTeam } from "./abd-reference";
import { mrwFirstTeam } from "./mrw-reference";
import { ownerIndnzTeam } from "./owner-indnz-reference";
import { bhwFirstTeam } from "./bhw-reference";
import { sswFirstTeam } from "./ssw-reference";
import { ylsFirstTeam } from "./yls-reference";
import { pkaFirstTeam } from "./pka-reference";
import { cwrFirstTeam } from "./cwr-reference";
import { abaFirstTeam } from "./aba-reference";
import { hawFirstTeam } from "./haw-reference";
import { hawViewerFirstTeam } from "./haw-viewer-reference";
import { pswViewerFirstTeam } from "./psw-viewer-reference";
import { uttFirstTeam } from "./utt-reference";
import { utyFirstTeam } from "./uty-reference";
import { uabFirstTeam } from "./uab-reference";
import { pswFirstTeam } from "./psw-reference";
import { abaylsFirstTeam } from "./abayls-reference";
import { nzind13FirstTeam } from "./nzind13-reference";
import { rdcyls13OwnerTeam } from "./rdcyls13-owner-reference";
import { pswasw14OwnerTeam } from "./pswasw14-owner-reference";
import { pakind19OwnerTeam } from "./pakind19-owner-reference";
import { abaeme14OwnerTeam } from "./abaeme14-owner-reference";
import { mrwssw15OwnerTeam } from "./mrwssw15-owner-reference";
import { ssasw17OwnerTeam } from "./ssawasw17-owner-reference";
import { abautt16OwnerTeam } from "./abautt16-owner-reference";
import { nzind15OwnerTeam } from './nzind15-owner-reference';
import { rdcaba15OwnerTeam } from './rdcaba15-owner-reference';
import { emerdc16OwnerTeam } from './emerdc16-owner-reference';
import { uabrdc17OwnerTeam } from './uabrdc17-owner-reference';
import { uabutt18OwnerTeam } from './uabutt18-owner-reference';
import { auseng15OwnerTeam } from './auseng15-owner-reference';
import { rdcFirstTeam } from "./rdc-reference";
import { abautt16FirstTeam } from './abautt16-viewer-reference';
import { mswNov6FirstTeam } from "./msw-nov6-reference";
import { aswmrw20FirstTeam } from './aswmrw20-reference';
import { utteme19OwnerTeam } from './utteme19-owner-reference';
import { hbwpsw19OwnerTeam } from './hbwpsw19-owner-reference';
import { hbwstw21OwnerTeam } from './hbwstw21-owner-reference';
import { sswpsw21FirstTeam } from './sswpsw21-live-reference';
import { auseng21OwnerTeam } from './auseng21-owner-reference';
import { sswpsw21OwnerTeam } from './sswpsw21-owner-reference';

/** Display-only rosters shared by completed cards and their full team previews. */
export function completedReferenceTeam(contest: Contest, entry: ContestEntry) {
  if (!contest.final_snapshot || !contest.private_testing) return null;
  const sides: [string, string] = [contest.match.a.name, contest.match.b.name];
  return adkrdv02OwnerTeam(referenceBaseId(contest), entry, sides)
    ?? engaus02OwnerTeam(referenceBaseId(contest), entry, sides)
    ?? mrwbhw01OwnerTeam(contest.id, entry, sides)
    ?? engaus27OwnerTeam(contest.id, entry, sides)
    ?? slinda27Team(contest.id, entry, sides)
    ?? sswmsw26Team(contest.id, entry, sides)
    ?? aswstw26OwnerTeam(contest.id, entry, sides)
    ?? mrwbhw25OwnerTeam(contest.id, entry, sides)
    ?? ggmie24OwnerTeam(contest.id, entry, sides)
    ?? engaus24OwnerTeam(contest.id, entry, sides)
    ?? dvsw24OwnerTeam(contest.id, entry, sides)
    ?? pakwslw23OwnerTeam(contest.id, entry, sides)
    ?? indapks23OwnerTeam(contest.id, entry, sides)
    ?? bhwasw22Rank2Team(contest.id, entry, sides)
    ?? bhwasw22OwnerTeam(contest.id, entry, sides)
    ?? dvmie22OwnerTeam(contest.id, entry, sides)
    ?? auseng21OwnerTeam(contest.id, entry, sides)
    ?? sswpsw21OwnerTeam(contest.id, entry, sides)
    ?? sswpsw21FirstTeam(contest.id, entry, sides)
    ?? aswmrw20FirstTeam(contest.id, entry, sides)
    ?? utteme19OwnerTeam(contest.id, entry, sides)
    ?? hbwpsw19OwnerTeam(contest.id, entry, sides)
    ?? hbwstw21OwnerTeam(contest.id, entry, sides)
    ?? lumFirstTeam(contest.id, entry, sides)
    ?? embFirstTeam(contest.id, entry, sides)
    ?? ajmFirstTeam(contest.id, entry, sides)
    ?? indOdiFirstTeam(contest.id, entry, sides)
    ?? stwFirstTeam(contest.id, entry, sides)
    ?? abdFirstTeam(contest.id, entry, sides)
    ?? mrwFirstTeam(contest.id, entry, sides)
    ?? ownerIndnzTeam(contest.id, entry, sides)
    ?? bhwFirstTeam(contest.id, entry, sides)
    ?? sswFirstTeam(contest.id, entry, sides)
    ?? ylsFirstTeam(contest.id, entry, sides)
    ?? pkaFirstTeam(contest.id, entry, sides)
    ?? cwrFirstTeam(contest.id, entry, sides)
    ?? abaFirstTeam(contest.id, entry, sides)
    ?? uttFirstTeam(contest.id, entry, sides)
    ?? utyFirstTeam(contest.id, entry, sides)
    ?? uabFirstTeam(contest.id, entry, sides)
    ?? pswFirstTeam(contest.id, entry, sides)
    ?? rdcFirstTeam(contest.id, entry, sides)
    ?? abaylsFirstTeam(contest.id, entry, sides)
    ?? nzind13FirstTeam(contest.id, entry, sides)
    ?? rdcyls13OwnerTeam(contest.id, entry, sides)
    ?? pswasw14OwnerTeam(contest.id, entry, sides)
    ?? pakind19OwnerTeam(contest.id, entry, sides)
    ?? abaeme14OwnerTeam(contest.id, entry, sides)
    ?? mrwssw15OwnerTeam(contest.id, entry, sides)
    ?? ssasw17OwnerTeam(contest.id, entry, sides)
    ?? abautt16OwnerTeam(contest.id, entry, sides)
    ?? nzind15OwnerTeam(contest.id, entry, sides)
    ?? uabrdc17OwnerTeam(contest.id, entry, sides)
    ?? uabutt18OwnerTeam(contest.id, entry, sides)
    ?? emerdc16OwnerTeam(contest.id, entry, sides)
    ?? rdcaba15OwnerTeam(contest.id, entry, sides)
    ?? auseng15OwnerTeam(contest.id, entry, sides)
    ?? hawFirstTeam(contest.id, entry, sides)
    ?? hawViewerFirstTeam(contest.id, entry, sides)
    ?? pswViewerFirstTeam(contest.id, entry, sides)
    ?? mswNov6FirstTeam(contest.id, entry, sides)
    ?? abautt16FirstTeam(contest.id, entry, sides);
}

/** Read-only projection used by Stats as well as full team previews. */
export function completedStatsPresentation(contest: Contest, scores: PlayerScore[], dreamIds: string[], mine?: ContestEntry) {
  const points = new Map(scores.map(score => [score.name, score]));
  const dream = new Set(dreamIds);
  const entries = contest.entries.map(entry => {
    const reference = completedReferenceTeam(contest, entry);
    if (!reference) return entry;
    for (const score of reference.scores) if (!points.has(score.name)) points.set(score.name, score);
    for (const id of reference.dreamIds) dream.add(id);
    return reference.entry;
  });
  return { entries, scores: [...points.values()], dreamIds: [...dream], mine: entries.find(entry => entry.id === mine?.id) };
}