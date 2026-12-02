import type {Item} from '../../schemas';
import {isMagicItem} from '../../utils/item-classification';
import {magicItemProfile,magicVariant,ringId,cloakId} from '../../utils/magic-item-profile';
import {cardName} from './labels';
import type {Card,Row} from './model';

export function ownedMagic(card:Card,catalog:readonly Item[]){
 const byId=new Map(catalog.map(item=>[item.id,item]));
 return card.rows.gear.flatMap(row=>{
  const item=byId.get(row.values.itemId);
  return item&&isMagicItem(item)?[{row,item}]:[];
 });
}
export function magicAutoEffect(item:Item){
 return ({[ringId]:'AC／豁免', [cloakId]:'AC／豁免', 'magic-gauntlets-of-dexterity':'DEX', 'magic-gauntlets-of-ogre-power':'STR／命中／伤害', 'dragon-117-magic-item-ring-of-the-bards':'AC／豁免'} as Record<string,string>)[item.id];
}
export function magicWeight(item:Item,row:Row):number|undefined{
 const override=row.values.magic_weight_lb?.trim();
 if(override&&Number.isFinite(Number(override))&&Number(override)>=0)return Number(override);
 return magicVariant(item,row.values)?.pounds;
}
export function magicPrintLines(card:Card,catalog:readonly Item[]){
 return ownedMagic(card,catalog).filter(({row})=>Number(row.values.quantity||1)>0).map(({item,row:{values:v}})=>{
  const variant=magicVariant(item,v), profile=magicItemProfile(item), charges=v.magic_charges?.trim();
  return [cardName(item.nameZh),variant?.label||v.magic_variant_note||(profile.types.length?'变体未选':''),v.quantity&&v.quantity!=='1'?`×${v.quantity}`:'',profile.charged||charges?`充能 ${charges||'未记'}`:''].filter(Boolean).join(' · ');
 });
}
export function removeOwnedMagic(card:Card,row:Row,item:Item){
 card.rows.gear=card.rows.gear.filter(entry=>entry.id!==row.id);
 if(card.rows.gear.some(entry=>entry.values.itemId===item.id))return [];
 const cleared:string[]=[];
 for(const slot of ['armor_item','shield_item']){
  if(card.fields[slot+'_id']===item.id||card.fields[slot]===item.id||row.values.equippedSlot===slot){
   card.fields[slot]=card.fields[slot+'_id']='';cleared.push(slot);
  }
 }
 card.rows.weapons=card.rows.weapons.filter(entry=>entry.values.magicAttackItemId!==item.id);
 return cleared;
}
