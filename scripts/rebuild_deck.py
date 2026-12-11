from pathlib import Path
import base64,subprocess,tempfile
root=Path(__file__).resolve().parent.parent
temporary=tempfile.TemporaryDirectory(prefix='nashao-deck-')
work=Path(temporary.name)
subprocess.run(['swift','-module-cache-path',str(work/'swift-cache'),str(root/'scripts/slice_deck.swift'),str(root/'assets/cartas/realistic-atlas-v1.png'),str(work)],check=True)
for suit in ['espadas','oros','copas','bastos']:
 for number in range(1,13):
  part={10:'sota',11:'caballo',12:'rey'}.get(number,'symbol')
  data=base64.b64encode((work/f'{suit}-{part}.png').read_bytes()).decode()
  # Art cells are embedded once per card; repeated pips reuse the same image.
  definition=f'<image id="art" href="data:image/png;base64,{data}" width="256" height="384"/>'
  if number>=10:
   art='<use href="#art" transform="translate(30 40) scale(.70)"/>'
  elif number==1:
   art='<use href="#art" transform="translate(36 49) scale(.66)"/>'
  else:
   # Evenly spaced, balanced 2-column pips with a central final pip for odd numbers.
   pairs=number//2;rows=pairs
   positions=[]
   ypositions=[91+(i*(178/(rows-1)) if rows>1 else 70) for i in range(rows)]
   for y in ypositions:positions.extend([(77,y),(163,y)])
   if number%2:positions.append((120,180))
   if number==2:positions=[(77,180),(163,180)]
   if number==3:positions=[(120,90),(120,180),(120,270)]
   if number in [4,5]:
    positions=[(77,105),(163,105),(77,252),(163,252)]
    if number==5:positions.append((120,180))
   # Coins fill more of their source cell than slender swords and clubs.
   scale=(.17 if number>=7 else .23) if suit=='oros' else (.19 if number==3 else .23 if number in [4,5] else .15 if number>=8 else .19 if number>=6 else .27)
   art=''.join(f'<use href="#art" transform="translate({x-128*scale:.2f} {y-192*scale:.2f}) scale({scale})"/>' for x,y in positions)
  name={1:'AS',10:'SOTA',11:'CABALLO',12:'REY'}.get(number,str(number))
  svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="480" height="720" viewBox="0 0 240 360" role="img" aria-label="{name} de {suit}"><defs><linearGradient id="paper" x2=".85" y2="1"><stop stop-color="#fff9e9"/><stop offset=".48" stop-color="#eee0c4"/><stop offset="1" stop-color="#d2bb94"/></linearGradient><linearGradient id="foil" x2="1" y2="1"><stop stop-color="#79502c"/><stop offset=".3" stop-color="#d9b87b"/><stop offset=".55" stop-color="#83603b"/><stop offset=".8" stop-color="#d9b87b"/><stop offset="1" stop-color="#70502e"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".48" numOctaves="3" seed="8" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".09"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter><clipPath id="window"><rect x="23" y="42" width="194" height="264" rx="2"/></clipPath>{definition}</defs><rect x="1" y="1" width="238" height="358" rx="11" fill="url(#paper)" stroke="#f5e4be" stroke-width="2"/><rect x="5" y="5" width="230" height="350" rx="8" fill="url(#paper)" filter="url(#grain)"/><rect x="10" y="10" width="220" height="340" rx="5" fill="none" stroke="url(#foil)" stroke-width="1.8"/><rect x="15" y="15" width="210" height="330" rx="3" fill="none" stroke="#9c7e50" stroke-width=".5"/><path d="M22 44V25H42M198 25H218V44M22 310V334H43M197 334H218V310" fill="none" stroke="#9c7945" stroke-width="1"/><text x="24" y="36" font-family="Georgia,serif" font-size="20" font-weight="bold" fill="#593b29">{number}</text><text x="216" y="36" text-anchor="end" font-family="Georgia,serif" font-size="9" letter-spacing="1" fill="#785a36">{suit.upper()}</text><g clip-path="url(#window)">{art}</g><path d="M36 308H204" stroke="#a98b57" stroke-width=".5"/><text x="120" y="325" text-anchor="middle" fill="#513622" font-family="Georgia,serif" font-weight="bold" font-size="12" letter-spacing="1">{name} DE {suit.upper()}</text><text x="120" y="340" text-anchor="middle" fill="#866744" font-family="Georgia,serif" font-size="6.5" letter-spacing="3.5">NASHAO</text></svg>'''
  (root/'assets/cartas'/f'{suit}-{number}.svg').write_text(svg)
