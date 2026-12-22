import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData, ModalFormData, MessageFormData } from "@minecraft/server-ui";

// Cambia este nombre por el gamertag exacto del administrador principal.
const ADMIN_NAME = "Acostaaa092535";
const EGG = "afcore:merchant_egg";
const WAND = "afcore:golden_wand";
const COIN = "afcore:coin";
const TAG = "afcore_merchant";
const ROLES = ["Granjero", "Minero", "Pescador", "Rey", "Herrero", "Mago"];
const ROLE_EVENTS = ["minecraft:become_farmer", "minecraft:become_miner", "minecraft:become_fisherman", "", "minecraft:become_armorer", ""];

function isAdmin(player) { return player?.name === ADMIN_NAME; }
function inv(player) { return player.getComponent("minecraft:inventory")?.container; }
function countItem(player, typeId) {
  const c = inv(player); if (!c) return 0;
  let n = 0; for (let i=0;i<c.size;i++) { const it=c.getItem(i); if(it?.typeId===typeId) n+=it.amount; }
  return n;
}
function takeItem(player, typeId, amount) {
  const c=inv(player); if(!c || countItem(player,typeId)<amount) return false;
  let left=amount;
  for(let i=0;i<c.size && left>0;i++){
    const it=c.getItem(i); if(!it || it.typeId!==typeId) continue;
    const take=Math.min(left,it.amount); left-=take;
    if(take===it.amount)c.setItem(i,undefined); else {it.amount-=take;c.setItem(i,it);}
  }
  return left===0;
}
function giveItem(player,typeId,amount) {
  const c=inv(player); if(!c) return false;
  let stackLeft=amount;
  while(stackLeft>0){
    const n=Math.min(64,stackLeft);
    const leftover=c.addItem(new ItemStack(typeId,n));
    if(leftover){player.dimension.spawnItem(leftover,player.location); }
    stackLeft-=n;
  }
  return true;
}
function readData(entity){
  try { return JSON.parse(entity.getDynamicProperty("afcore:data") ?? "{}"); }
  catch { return {}; }
}
function writeData(entity,data){ entity.setDynamicProperty("afcore:data",JSON.stringify(data)); }
function safeText(value,max=120){return String(value??"").replace(/[\u0000-\u001f]/g," ").slice(0,max);}
function notify(player,msg){try{player.sendMessage("§6[AFCORE] §r"+msg);}catch{}}

async function editMerchant(player,entity){
  if(!isAdmin(player)){notify(player,"Solo el administrador puede editar comerciantes.");return;}
  const data=readData(entity);
  const form=new ActionFormData().title("§6AFCORE · Editor").body("§7Profesión: §f"+(data.role??"Granjero")+"\n§7Nombre: §f"+(data.name??"Comerciante"));
  form.button("Editar identidad y diálogo");
  form.button("Configurar lo que COMPRA");
  form.button("Configurar lo que VENDE");
  form.button("Eliminar comerciante");
  form.button("Cerrar");
  const res=await form.show(player); if(res.canceled)return;
  if(res.selection===0)return editIdentity(player,entity,data);
  if(res.selection===1)return editCatalog(player,entity,data,"buys");
  if(res.selection===2)return editCatalog(player,entity,data,"sells");
  if(res.selection===3){
    const confirm=await new MessageFormData().title("Eliminar comerciante").body("¿Eliminar a "+(data.name??"este comerciante")+"? Esta acción no se puede deshacer.").button1("Eliminar").button2("Cancelar").show(player);
    if(!confirm.canceled && confirm.selection===0){entity.remove();notify(player,"Comerciante eliminado.");}
  }
}
async function editIdentity(player,entity,data){
  const form=new ModalFormData().title("Identidad del comerciante")
    .dropdown("Profesión",ROLES,Math.max(0,ROLES.indexOf(data.role??"Granjero")))
    .textField("Nombre visible","Ej. Aldeano del mercado",data.name??"Comerciante")
    .textField("Diálogo","¡Bienvenido! ¿Qué necesitas?",data.dialogue??"¡Bienvenido! ¿Qué necesitas?");
  const r=await form.show(player);if(r.canceled)return;
  data.role=ROLES[r.formValues[0]];data.name=safeText(r.formValues[1],40)||data.role;data.dialogue=safeText(r.formValues[2],180);
  entity.nameTag="§6"+data.name+"\n§7"+data.role;
  writeData(entity,data);notify(player,"Identidad y diálogo guardados.");
}
async function editCatalog(player,entity,data,kind){
  const label=kind==="buys"?"COMPRA (el NPC te paga)":"VENTA (tú pagas al NPC)";
  const catalog=data[kind]??[];
  const form=new ActionFormData().title("§6"+label).body("Añade objetos usando su identificador de Minecraft. Ejemplo: minecraft:wheat\nCada precio aumenta en pasos de 1 moneda.");
  catalog.forEach((entry,i)=>form.button((i+1)+". "+entry.item+" ×"+entry.amount+" — "+entry.price+" monedas"));
  form.button("＋ Añadir producto");form.button("Volver");
  const r=await form.show(player);if(r.canceled)return;
  if(r.selection<catalog.length){
    const index=r.selection;
    const confirm=await new MessageFormData().title("Producto").body(catalog[index].item+"\n¿Quieres eliminarlo del catálogo?").button1("Eliminar").button2("Conservar").show(player);
    if(!confirm.canceled&&confirm.selection===0){catalog.splice(index,1);data[kind]=catalog;writeData(entity,data);notify(player,"Producto eliminado del catálogo.");}
    return editCatalog(player,entity,data,kind);
  }
  if(r.selection===catalog.length){
    const add=new ModalFormData().title("Añadir producto")
      .textField("ID del objeto","minecraft:wheat","minecraft:wheat")
      .slider("Cantidad por operación",1,64,1,1)
      .slider("Precio en monedas",1,256,1,5);
    const a=await add.show(player);if(a.canceled)return;
    const item=safeText(a.formValues[0],80);
    if(!/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(item)){notify(player,"Identificador no válido. Usa namespace:objeto.");return;}
    const amount=Math.max(1,Math.floor(a.formValues[1]));
    const price=Math.max(1,Math.floor(a.formValues[2]));
    data[kind]=catalog.concat([{item,amount,price}]);writeData(entity,data);
    notify(player,"Producto añadido por "+price+" monedas.");return editCatalog(player,entity,data,kind);
  }
  return editMerchant(player,entity);
}
async function tradeMenu(player,entity){
  const data=readData(entity);
  const form=new ActionFormData().title("§6"+(data.name??"Comerciante"))
    .body("§7"+(data.role??"Comerciante")+"\n§f"+(data.dialogue??"¿En qué puedo ayudarte?")+"\n\n§6Tu saldo: §e"+countItem(player,COIN)+" monedas");
  form.button("Comprar al comerciante");
  form.button("Vender al comerciante");
  form.button("Salir");
  const r=await form.show(player);if(r.canceled||r.selection===2)return;
  const kind=r.selection===0?"sells":"buys";
  const list=data[kind]??[];
  if(!list.length){notify(player,"Este comerciante todavía no tiene productos en esta sección.");return;}
  const menu=new ActionFormData().title(kind==="sells"?"Comprar":"Vender").body("Selecciona un producto.");
  list.forEach(x=>menu.button(x.item+" ×"+x.amount+" — "+x.price+" monedas"));
  const chosen=await menu.show(player);if(chosen.canceled)return;
  const entry=list[chosen.selection];if(!entry)return;
  if(kind==="sells"){
    if(!takeItem(player,COIN,entry.price)){notify(player,"No tienes suficientes monedas.");return;}
    giveItem(player,entry.item,entry.amount);notify(player,"Has comprado "+entry.amount+" × "+entry.item+".");
  } else {
    if(!takeItem(player,entry.item,entry.amount)){notify(player,"No tienes el objeto necesario.");return;}
    giveItem(player,COIN,entry.price);notify(player,"Has vendido el objeto por "+entry.price+" monedas.");
  }
}
function createMerchant(player){
  const p={x:player.location.x,y:player.location.y,z:player.location.z};
  const loc={x:p.x,y:p.y,z:p.z};
  try{
    const entity=player.dimension.spawnEntity("minecraft:villager_v2",loc);
    entity.addTag(TAG);
    const data={role:"Granjero",name:"Comerciante",dialogue:"¡Bienvenido! ¿Qué necesitas?",buys:[],sells:[]};
    writeData(entity,data);entity.nameTag="§6Comerciante\n§7Granjero";
    entity.addEffect("resistance",999999,{amplifier:255,showParticles:false});
    entity.addEffect("fire_resistance",999999,{amplifier:1,showParticles:false});
    notify(player,"Comerciante creado. Usa la varita dorada para configurarlo.");
  }catch(e){notify(player,"No se pudo crear el comerciante: "+e);}
}

world.afterEvents.itemUse.subscribe(ev=>{
  const player=ev.source;
  if(!player || player.typeId!=="minecraft:player")return;
  if(ev.itemStack.typeId===EGG){
    if(!isAdmin(player)){notify(player,"Solo el administrador puede colocar comerciantes.");return;}
    createMerchant(player);
  }
});
world.afterEvents.playerInteractWithEntity.subscribe(ev=>{
  const {player,target}=ev;
  if(!target?.hasTag(TAG))return;
  const held=inv(player)?.getItem(player.selectedSlotIndex);
  if(held?.typeId===WAND){editMerchant(player,target).catch(()=>notify(player,"No se pudo abrir el editor."));return;}
  tradeMenu(player,target).catch(()=>notify(player,"No se pudo abrir el comercio."));
});
world.beforeEvents.entityHurt.subscribe(ev=>{
  if(ev.hurtEntity?.hasTag(TAG))ev.cancel=true;
});
world.beforeEvents.entityRemove.subscribe?.(ev=>{
  // El daño normal y las interacciones no eliminan comerciantes; la eliminación administrativa
  // se realiza únicamente desde el editor con la varita dorada.
});
system.runInterval(()=>{
  for(const player of world.getPlayers()){
    if(!isAdmin(player))continue;
    // No se entrega automáticamente: el administrador decide cuándo obtener los objetos.
  }
},200);
