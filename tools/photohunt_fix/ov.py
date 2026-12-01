# helper: python3 tools/photohunt_fix/ov.py '<json object of id -> override>'  (merges into overrides.json)
import json,sys,os
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'overrides.json')
o=json.load(open(p)) if os.path.exists(p) else {}
o.update(json.loads(sys.argv[1]))
json.dump(o,open(p,'w'),indent=1,sort_keys=True)
print(len(o),'overrides')
