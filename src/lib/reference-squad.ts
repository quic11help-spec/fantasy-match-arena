import type { Match } from "@/components/come/MatchCard";
import type { ContestPlayer,PlayerRole } from "./contest-model";
/** User's pre-lineup screenshots: historical display points, not this match's live scores. */
const rows: [string,PlayerRole,string,number,number][] = [
 ["Rahmanullah Gurbaz","WK","Afghanistan",8.5,32], ["Tadiwanashe Marumani","WK","Zimbabwe",7.5,45], ["Noor","WK","Afghanistan",7.5,0], ["Tafadzwa Tsiga","WK","Zimbabwe",6.5,65],
 ["Innocent Kaia","BAT","Zimbabwe",7.5,99], ["Mohammad Akram","BAT","Afghanistan",7.5,22], ["Ibrahim Zadran","BAT","Afghanistan",7,18], ["Sediqullah Atal","BAT","Afghanistan",7,43], ["Ijaz Ahmad Ahmadzai","BAT","Afghanistan",6.5,219], ["Ben Curran","BAT","Zimbabwe",6,15],
 ["Shahidullah Kamal","AR","Afghanistan",8,139], ["Azmatullah Omarzai","AR","Afghanistan",8.5,378], ["Sikandar Raza","AR","Zimbabwe",9,339], ["Ryan Burl","AR","Zimbabwe",8,76], ["Brian Bennett","AR","Zimbabwe",7.5,69], ["Brad Evans","AR","Zimbabwe",7.5,171], ["Wessly Madhevere","AR","Zimbabwe",7,47],
 ["Rashid Khan","BOWL","Afghanistan",9,281], ["Mujeeb Ur Rahman","BOWL","Afghanistan",8.5,92], ["Blessing Muzarabani","BOWL","Zimbabwe",8.5,0], ["Fareed Ahmad Malik","BOWL","Afghanistan",8,34], ["Abdullah Ahmadzai","BOWL","Afghanistan",8,82], ["Newman Nyamhuri","BOWL","Zimbabwe",8,146], ["Noor Ahmad","BOWL","Afghanistan",8,16],
];
/** Screenshot-visible extras: % selected, past batting order, bowling type, % captain / vice-captain. */
type Meta={short?:string;sel?:number;played?:boolean;order?:number;kind?:"spin"|"pace";c?:number;vc?:number};
const meta:Record<string,Meta>={
 "Rahmanullah Gurbaz":{sel:84.52,played:true,order:1,c:7.68,vc:4.96}, "Tadiwanashe Marumani":{sel:17.57,played:true,order:5}, "Noor":{sel:0.71}, "Tafadzwa Tsiga":{sel:13.66,played:true,order:7},
 "Innocent Kaia":{sel:43.63,played:true,order:2,c:1.2,vc:1.71}, "Mohammad Akram":{sel:12.11,played:true,order:4,c:0.91,vc:0.99}, "Ibrahim Zadran":{sel:52.1,played:true,order:2,c:5.34,vc:4.84}, "Sediqullah Atal":{sel:35.51,played:true,order:3,c:2.71,vc:2.67}, "Ijaz Ahmad Ahmadzai":{short:"I Ahmadzai",sel:62.4,played:true,order:7}, "Ben Curran":{sel:0.77,played:true},
 "Shahidullah Kamal":{sel:63.44,played:true,order:5,kind:"spin"}, "Azmatullah Omarzai":{sel:92.75,played:true,order:6,kind:"pace",c:36.22,vc:18.34}, "Sikandar Raza":{sel:94.76,played:true,order:3,kind:"spin",c:15.89,vc:28.8}, "Ryan Burl":{sel:34.15,played:true,order:4,kind:"spin",c:0.71,vc:1.32}, "Brian Bennett":{sel:54.23,played:true,order:1,kind:"spin"}, "Brad Evans":{played:true,order:8,kind:"pace",c:4.76,vc:8.86}, "Wessly Madhevere":{sel:9.63,played:true,order:6},
 "Rashid Khan":{sel:93.12,played:true,order:8,kind:"spin",c:14.87,vc:12.45}, "Mujeeb Ur Rahman":{short:"Ur Rahman",sel:26.42,played:true,order:9,kind:"spin",c:0.45,vc:0.8}, "Blessing Muzarabani":{sel:3.02,kind:"pace"}, "Fareed Ahmad Malik":{short:"F Ahmad",sel:14.29,played:true,kind:"pace"}, "Abdullah Ahmadzai":{sel:65.83,played:true,kind:"pace"}, "Newman Nyamhuri":{sel:5.29,played:true,kind:"pace"},
 "EC Dsouza":{short:"EC Dsouza"}, "Afzal Khan":{short:"Afzal Khan"}, "De Klerk":{short:"De Klerk"}, "SU Rehman":{short:"SU Rehman"},
};
const art=import.meta.glob<{default:{url:string}}>("../assets/players/*.png.asset.json",{eager:true});
const photo=(name:string)=>art[`../assets/players/${name.toLowerCase().replace(/\s+/g,"-")}.png.asset.json`]?.default.url;
export type SelectionPlayer=ContestPlayer & {pastPoints?:number;short?:string;selPercent?:number;playedLast?:boolean;battingOrder?:number;bowlKind?:"spin"|"pace";captainPercent?:number;vicePercent?:number};
export function screenshotSquad(match:Pick<Match,"a"|"b"|"start">):SelectionPlayer[]{
 if(![match.a.code,match.b.code].includes("AFG")||![match.a.code,match.b.code].includes("ZIM")||match.start!==1793543400000)return [];
 return rows.map(([name,role,side,credits,pastPoints])=>{const m=meta[name]??{};const image=photo(name);return {id:`afgzim-ref-${name.replace(/\W/g,"").toLowerCase()}`,name,role,side,credits,pastPoints,...(image?{image}:{}),...(m.short?{short:m.short}:{}),...(m.sel!==undefined?{selPercent:m.sel}:{}),...(m.played?{playedLast:true}:{}),...(m.order?{battingOrder:m.order}:{}),...(m.kind?{bowlKind:m.kind}:{}),...(m.c!==undefined?{captainPercent:m.c}:{}),...(m.vc!==undefined?{vicePercent:m.vc}:{})};});
}
/** Screenshot portrait / short label for a saved player name (display only). */
export const referencePhoto = (name: string) => photo(name);
export const referenceShort = (name: string) => meta[name]?.short;
