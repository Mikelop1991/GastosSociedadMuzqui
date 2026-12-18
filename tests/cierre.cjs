const assert=require('node:assert/strict'), vm=require('node:vm'),fs=require('node:fs');
const gs=fs.readFileSync(require('node:path').join(__dirname,'..','Code.gs'),'utf8');
const estados=new Map();
let correos=0,archivos=0,fallo=false;
const contexto={
 Date:class extends Date{constructor(...a){super(...(a.length?a:[2027,2,1]))}},
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>estados.get(k),setProperty:(k,v)=>estados.set(k,v)})},
 LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
 Logger:{log(){}},CORREO_EXCEL:'prueba@example.invalid',
 leerGastos_:()=>[],excelDelAnio_:y=>{assert.equal(y,2026);return {copyBlob:()=>({setName(){}})}},
 DriveApp:{getFoldersByName:()=>({hasNext:()=>false}),createFolder:()=>({createFile(){archivos++}})},
 MailApp:{sendEmail(){correos++;if(fallo)throw Error('interrupción')}}
};
vm.runInNewContext(gs.slice(gs.indexOf('const MESES_N'),gs.indexOf('function excelDelAnio_')),contexto);
assert.equal(contexto.probarEnvio(),'2027-02');
assert.deepEqual([correos,archivos,estados.size],[0,0,0]);
contexto.enviarExcelMensual();contexto.enviarExcelMensual();
assert.deepEqual([correos,archivos],[1,1]);
estados.clear();fallo=true;
assert.throws(contexto.enviarExcelMensual,/interrupción/);
assert.throws(contexto.enviarExcelMensual,/Verifica/);
assert.deepEqual([correos,archivos],[2,2]);
console.log('Cierre de febrero, vista previa, repetición y fallo ambiguo verificados.');
