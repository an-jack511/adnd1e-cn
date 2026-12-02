import type {Item} from '../schemas';
import {isMagicItem} from './item-classification';

export type MagicVariant = {id:string; label:string; pounds?:number; protection?:[ac:number,save:number]};
const variants=(...labels:string[]):MagicVariant[]=>labels.map((label,i)=>({id:String(i+1),label}));
const bags:MagicVariant[] = [250,500,1000,1500].map((capacity,i)=>({id:String(i+1),label:`${['I','II','III','IV'][i]} 型（容量 ${capacity} 磅）`,pounds:[15,15,35,60][i]}));
const byId:Record<string,MagicVariant[]> = {
 'dmg-item-bag-of-holding':bags,
 'dmg-item-bag-of-tricks':variants('I 型（d10：1–5）','II 型（d10：6–8）','III 型（d10：9–0）'),
 'magic-crystal-ball':variants('普通','附带锐耳术','附带 ESP','附带心灵感应'),
 'magic-ring-of-regeneration':variants('普通再生','吸血再生'),
 'magic-horn-of-valhalla':variants('银','黄铜','青铜','铁'),
 'magic-ring-of-protection':[
  ...[1,2,3].map(n=>({id:String(n),label:`+${n}`,protection:[n,n] as [number,number]})),
  {id:'2-radius',label:'+2（5 尺半径）',protection:[2,2]},
  {id:'3-radius',label:'+3（5 尺半径）',protection:[3,3]},
  {id:'4',label:'AC +4／豁免 +2',protection:[4,2]},
  {id:'6',label:'AC +6／豁免 +1',protection:[6,1]},
 ],
 'magic-cloak-of-protection':[1,2,3,4,5].map(n=>({id:String(n),label:`+${n}`,protection:[n,n]})),
};
export const ringId='magic-ring-of-protection', cloakId='magic-cloak-of-protection';
export function magicItemProfile(item:Item){
 const types=byId[item.id]??[];
 const text=[item.description,...(item.details??[]).map(d=>d.html.replace(/<[^>]*>/g,' '))].join(' ');
 const charged=/\b(?:charges?|recharge\w*)\b|(?:消耗|剩余|重新|耗尽).{0,10}充能|次充能/i.test(text)||/魔杖|权杖|法杖/.test(item.subCategory??'');
 const chargeNote=({
  'magic-wand-of-fire':'燃烧之手／烟火术各耗 1 次；火球术／火墙术各耗 2 次。可重新充能。',
  'magic-staff-of-striking':'每次命中消耗 1–3 次充能。可重新充能。',
 } as Record<string,string>)[item.id];
 const possibleVariants=/\b(?:different (?:types|varieties)|varieties|variants)\b|(?:有|分为|分成)[^。；]{0,8}(?:种|款)|(?:骰值|掷骰)[^。；]{0,14}(?:种类|品质)/i.test(item.description);
 return {types,charged,chargeNote,possibleVariants};
}
export function magicVariant(item:Item,values:Record<string,string>){
 const id=values.magic_variant??values.protection_bonus;
 return byId[item.id]?.find(type=>type.id===id);
}
export function magicPickerNote(item:Item){
 if(!isMagicItem(item))return '';
 const {types,charged,chargeNote,possibleVariants}=magicItemProfile(item);
 return [charged?'可记录剩余充能':'',chargeNote,types.length?`变体：${types.map(type=>type.label).join('、')}`:possibleVariants?'可能有不同款式，见条目正文':'' ].filter(Boolean).join(' · ');
}
