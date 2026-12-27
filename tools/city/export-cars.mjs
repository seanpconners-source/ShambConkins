#!/usr/bin/env node
// City game: write the car models made in code (src/engines/mw/carGen.js) as a CAR1 file (format: tools/city/build-cars.py),
// for tools that read model files (tools/city/car-templates.py: CARS=<file>). The game itself builds them while it loads.
//   node tools/city/export-cars.mjs [out.bin.gz]      (default local-test-reports/citycars-gen.bin.gz)
import {req} from '../../tests/load.mjs';
import fs from 'fs';import zlib from 'zlib';import path from 'path';
const G=req('src/engines/mw/carGen.js');
const out=process.argv[2]||'local-test-reports/citycars-gen.bin.gz';
const lib=G.makeLib(0,{merge:true});
const vb=Buffer.from(lib.f.buffer,lib.f.byteOffset,lib.meta.verts*28),ibb=Buffer.from(lib.ib.buffer,lib.ib.byteOffset,lib.ib.byteLength);
const meta={...lib.meta,vb:0,ib:vb.length};for(const m of Object.values(meta.models)){delete m.seams;}
let js=JSON.stringify(meta);while((8+js.length)%4)js+=' ';
const head=Buffer.alloc(8);head.write('CAR1',0,'latin1');head.writeUInt32LE(js.length,4);
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,zlib.gzipSync(Buffer.concat([head,Buffer.from(js,'latin1'),vb,ibb])));
console.log('wrote',out,Object.keys(meta.models).length,'models',meta.verts,'verts');
