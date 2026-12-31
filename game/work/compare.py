"""Summarise the three matched play-throughs; only completed files are accepted in strict mode."""
from pathlib import Path
import json, sys, re, statistics
strict='--strict' in sys.argv
def load(folder, seed):
    data=(Path(folder)/f'campaign-{seed}.log').read_text()
    events=[json.loads(line) for line in data.splitlines() if line.startswith('{"flight"')]
    final=re.search(r'^Final false true 60 (\d+) (\d+)',data,re.M)
    if strict:
        assert final and [f['L'] for f in events if f['clear']]==list(range(1,61))
        assert not any(f['rev'] for f in events)
    return events, int(final[1]) if final else None
def summarize(ds):
    print('seed | attempts | wins | objectives | stars | min | boss 60s | final coins')
    for seed,(d,stars) in ds.items():
        t=d[-1]
        print(seed,len(d),sum(e['clear'] for e in d),sum(bool(e['obj']) for e in d),stars,round(sum(e['seconds']for e in d)/60,2),t['seconds']-t['bossAt'] if t['bossAt'] and t['L']==60 else '-',t['coins'])
    print('range | sorties | damage > 0 | drone loss > 0 | clear | objectives | min HP% | mean damage / max HP%')
    for a,b in [(1,30),(31,40),(41,50),(51,60),(31,60),(1,60)]:
        row=[e for d,_ in ds.values() for e in d if a<=e['L']<=b]
        if not row:continue
        print(f'{a}-{b}',len(row),sum(e['dmg']>0 for e in row),sum(e.get('lostDrones',0)>0 for e in row) if 'lostDrones' in row[0] else '-',sum(e['clear'] for e in row),sum(bool(e['obj']) for e in row),round(min(e['health']/e['maxHp'] for e in row)*100,1),round(statistics.mean(e['dmg']/e['maxHp'] for e in row)*100,1))
seeds=[171,815,901]
baseline={s:load('../baseline',s) for s in seeds}
review={s:load('.',s) for s in seeds}
print('Prior build');summarize(baseline)
print('Review');summarize(review)
for s in seeds:
    different=[x['L'] for x,y in zip(baseline[s][0][:30],review[s][0][:30]) if any(y[k]!=v for k,v in x.items())]
    print('First 30 levels with differences',s,different)
    if strict:assert not different
