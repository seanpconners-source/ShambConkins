// Names Regis can say: the same list as TPIR's name clips (tpirVoice nameOnlyLines: Sean, Amber + every character's short name).
import {req} from '../../tests/load.mjs';
export function regisNames(){const {nameOnlyLines}=req('src/data/tpirVoice.js');return nameOnlyLines().map(([k,,t])=>[k.slice(3),t.replace(/,$/,'')]);}
