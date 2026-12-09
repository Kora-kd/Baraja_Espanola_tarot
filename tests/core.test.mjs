import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { cartas } from '../mockData.js';
import { calcularArcanoNacimiento as calculate } from '../arcanoCalculator.js';
import { cardAnalysis, readingAnalysis, birthAnalysis } from '../analysis.js';
import { validateJournal } from '../experience.js';

test('la fecha de referencia produce 5 de Oros y rechaza fechas imposibles', () => {
  const result = calculate('1986-05-12');
  assert.equal(result.numero, 5);
  assert.equal(result.palo, 'Oros');
  assert.equal(result.signo, 'Tauro');
  for (const date of ['', 'incorrecta', '2025-02-29', '2026-04-31', '9999-01-01']) assert.equal(calculate(date), null);
  assert.ok(calculate('2000-02-29'));
});

test('las 48 cartas tienen ilustración, contenido distinto y análisis en ambas orientaciones', () => {
  assert.equal(cartas.length, 48);
  assert.equal(new Set(cartas.map(card => card.id)).size, 48);
  for (const key of ['general', 'amor', 'trabajo']) assert.equal(new Set(cartas.map(card => card.significadoDerecho[key])).size, 48);
  for (const card of cartas) {
    assert.ok(existsSync(new URL(`../${card.imagenUrl}`, import.meta.url)));
    for (const inverted of [false, true]) {
      const record = { id: card.id, inverted };
      assert.ok(cardAnalysis(record).paragraphs.join('').length > 250);
      assert.equal(readingAnalysis([record]).length, 4);
    }
  }
});

test('la lectura conjunta distingue palos repetidos y orientación invertida', () => {
  const same = readingAnalysis(['oros-1', 'oros-2', 'oros-3'].map(id => ({ id, inverted: false })));
  assert.match(same[0].text, /tres cartas comparten Oros/);
  const mixed = readingAnalysis([{ id: 'espadas-1', inverted: false }, { id: 'copas-2', inverted: true }, { id: 'bastos-3', inverted: false }]);
  assert.equal(mixed.length, 7);
  assert.ok(mixed[0].text.includes(cardAnalysis({id:'espadas-1',inverted:false}).title.toLowerCase()));
  assert.match(mixed[2].text, /inversión/);
  assert.match(mixed[6].text, /1 de las tres cartas/);
});

test('las copias válidas conservan notas como texto y las inválidas se rechazan', () => {
  const entry = { id: 'prueba', date: '2026-12-07T12:00:00Z', type: 'Prueba', note: '<script>texto</script>', summary: 'Resumen', cards: [{ id: 'oros-5', inverted: false }] };
  const backup = entries => ({ format: 'nashao-journal', version: 1, entries });
  assert.equal(validateJournal(backup([entry]))[0].note, entry.note);
  assert.throws(() => validateJournal({ format: 'otro', entries: [] }));
  assert.throws(() => validateJournal(backup([entry, entry])));
  assert.throws(() => validateJournal(backup([{ ...entry, cards: [{ id: 'inexistente', inverted: false }] }])));
  assert.throws(() => validateJournal(backup([{ ...entry, note: 'a'.repeat(1001) }])));
});

test('el manifiesto y el precaché solo referencian recursos locales existentes', () => {
  const root = new URL('../', import.meta.url);
  const worker = readFileSync(new URL('sw.js', root), 'utf8');
  const resources = JSON.parse(worker.match(/const ASSETS=(.*);/)[1]);
  for (const resource of resources) assert.ok(existsSync(new URL(resource, root)), resource);
  const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', root), 'utf8'));
  for (const icon of manifest.icons) assert.ok(existsSync(new URL(icon.src, root)));
});

test('las cartas realistas contienen arte embebido y el número correcto de símbolos', () => {
  for (const card of cartas) {
    const svg = readFileSync(new URL(`../${card.imagenUrl}`, import.meta.url), 'utf8');
    assert.match(svg, /data:image\/png;base64,/);
    assert.equal((svg.match(/<use href="#art"/g) || []).length, card.numero < 10 ? card.numero : 1);
  }
});

// Compare decoded alpha pixels against the exact atlas cell: dimensions alone
// cannot detect a centred crop accidentally substituted for a zero-offset crop.
async function decodeRGBA(png) {
  const { inflateSync } = await import('node:zlib');
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  assert.equal(png[24],8);assert.equal(png[25],6);
  const parts=[];
  for(let offset=8;offset<png.length;){const length=png.readUInt32BE(offset);if(png.toString('ascii',offset+4,offset+8)==='IDAT')parts.push(png.subarray(offset+8,offset+8+length));offset+=length+12;}
  const raw=inflateSync(Buffer.concat(parts)),pixels=Buffer.alloc(width*height*4),stride=width*4;
  const paeth=(a,b,c)=>{const p=a+b-c,da=Math.abs(p-a),db=Math.abs(p-b),dc=Math.abs(p-c);return da<=db&&da<=dc?a:db<=dc?b:c;};
  for(let y=0;y<height;y++){const filter=raw[y*(stride+1)];for(let x=0;x<stride;x++){const i=y*stride+x,left=x>=4?pixels[i-4]:0,up=y?pixels[i-stride]:0,corner=y&&x>=4?pixels[i-stride-4]:0;const correction=[0,left,up,Math.floor((left+up)/2),paeth(left,up,corner)][filter];pixels[i]=(raw[y*(stride+1)+1+x]+correction)&255;}}
  return {width,height,pixels};
}

test('las 16 ilustraciones corresponden a su celda exacta del atlas y caben completas',async()=>{
  const atlas=await decodeRGBA(readFileSync(new URL('../assets/cartas/realistic-atlas-v1.png',import.meta.url)));
  for(const [row,suit] of ['espadas','oros','copas','bastos'].entries()){
    const artwork=new Map();
    for(const [column,number] of [1,10,11,12].entries()){
      const svg=readFileSync(new URL(`../assets/cartas/${suit}-${number}.svg`,import.meta.url),'utf8');
      const image=await decodeRGBA(Buffer.from(svg.match(/base64,([^"]+)/)[1],'base64'));
      assert.equal(image.width,256);assert.equal(image.height,384);
      let bad=0,minX=256,minY=384,maxX=0,maxY=0;
      for(let y=0;y<384;y++)for(let x=0;x<256;x++){
        const alpha=image.pixels[(y*256+x)*4+3],expected=atlas.pixels[((row*384+y)*atlas.width+column*256+x)*4+3];
        if(Math.abs(alpha-expected)>1)bad++;
        if(alpha>24){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
      }
      assert.ok(bad<256*384*.001,`${suit}-${number}: celda equivocada`);
      artwork.set(number,{minX,minY,maxX,maxY});
    }
    for(let number=1;number<=12;number++){
      const svg=readFileSync(new URL(`../assets/cartas/${suit}-${number}.svg`,import.meta.url),'utf8');
      const bounds=artwork.get(number>=10?number:1);
      for(const match of svg.matchAll(/<use href="#art" transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)"/g)){
        const x=Number(match[1]),y=Number(match[2]),scale=Number(match[3]);
        assert.ok(x+bounds.minX*scale>=22&&x+bounds.maxX*scale<=218&&y+bounds.minY*scale>=41&&y+bounds.maxY*scale<=307,`${suit}-${number}: ilustración fuera del marco`);
      }
    }
  }
});


test('cada carta tiene una escena, una tensión y un gesto propios, sin bloques duplicados',()=>{
  const scenes=new Set(),edges=new Set(),gestures=new Set(),questions=new Set();
  for(const card of cartas){
    const sections=birthAnalysis(card);
    assert.equal(sections.length,4);
    assert.equal(new Set(sections.map(s=>s.text)).size,4);
    scenes.add(sections[0].text);edges.add(sections[1].text);gestures.add(sections[2].text);questions.add(sections[3].text);
    assert.equal(cardAnalysis({id:card.id,inverted:true}).paragraphs[0],sections[1].text);
    assert.equal(new Set(readingAnalysis([{id:card.id,inverted:true}]).map(s=>s.text)).size,4);
    assert.ok(!sections.map(s=>s.text).join(' ').includes('puede ayudarte a responder con intención'));
  }
  for(const set of [scenes,edges,gestures,questions])assert.equal(set.size,48);
  const six=birthAnalysis(cartas.find(c=>c.id==='copas-6'));
  assert.match(six[0].text,/pasillo/);
  assert.match(six[2].text,/gesto de cuidado/);
});
