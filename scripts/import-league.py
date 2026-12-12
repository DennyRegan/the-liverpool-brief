"""Offline import. Inputs: Elvidge League_Results.csv, Club_Name_History.csv,
Liverpool FCHD page saved as HTML, last completed season's starting year.
See public/league-credits.txt for original data attribution and licence."""
import csv, json, re, sys
from collections import defaultdict
from pathlib import Path

def csv_rows(file):
    with open(file,encoding="utf-8-sig") as f:
        yield from csv.DictReader(f)

results, aliases, check, cutoff = sys.argv[1:]
names=defaultdict(list)
for a in csv_rows(aliases):
    names[a['Team']].append(a)
seasons=defaultdict(list)
for g in csv_rows(results):
    if g['Expunged']!='0' or 'Liverpool' not in [g['HomeTeam'],g['AwayTeam']]:
        continue
    y=int(g['Season'][:4])
    if y>int(cutoff):
        continue
    home=g['HomeTeam']=='Liverpool'
    opp=g['AwayTeam' if home else 'HomeTeam']
    day=g['Date']
    historical=next((a['Name'] for a in names[opp] if a['StartDate']<=day<=(a['EndDate'] or '9999')),opp)
    if opp=='Milton Keynes Dons' and historical=='Wimbledon':
        opp=historical
    score=[int(g['hGoal']),int(g['aGoal'])]
    seasons[g['Season'][:4]+'-'+g['Season'][-2:]].append([day,opp,'H' if home else 'A',*(score if home else score[::-1]),historical if historical!=opp else ''])
reference={}
for line in Path(check).read_text(encoding="latin1").splitlines():
    cols=re.sub('<[^>]*>','',line).split()
    if len(cols)==10 and cols[1] in ['FL-1','FL-2','FA-PREM'] and '/' in cols[-1]:
        reference[cols[0]]=[int(x) for x in cols[2:-1]]
failures=[]
for sid, games in seasons.items():
    w=sum(g[3]>g[4] for g in games)
    d=sum(g[3]==g[4] for g in games)
    row=[len(games),w,d,len(games)-w-d,sum(g[3] for g in games),sum(g[4] for g in games),w*(3 if sid>='1981-82' else 2)+d]
    if row!=reference.get(sid):
        failures.append((sid,row,reference.get(sid)))
print(len(seasons),sum(map(len,seasons.values())),len(reference),failures[:10])
if failures: raise ValueError("Unresolved season totals")
Path('content/league/games.json').write_text(json.dumps(seasons,ensure_ascii=False,separators=(',',':')).replace('],[','],\n[')+'\n')
