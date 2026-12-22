import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const root=process.cwd();
const out=path.join(root,"dist");fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const folder of ["BP","RP"]){
  const zip=path.join(out,folder+".zip");
  execFileSync("zip",["-qr",zip,folder],{cwd:root});
}
const tmp=path.join(out,"AFCORE-Comercios-2.0.0.mcaddon");
execFileSync("zip",["-q",tmp,"BP.zip","RP.zip"],{cwd:out});
console.log("Creado",tmp);
