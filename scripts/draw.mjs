export const bg = '#09150e', border = '#193523', white = '#edf7ef', muted = '#a4c6b0';
export const greens = ['#12251a', '#0e492c', '#007538', '#26a647', '#41d95a'];
export const green = greens[4];
export const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const repeat = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
export const rect = (x,y,w,h,fill,r=2,stroke='none') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
export const txt = (x,y,s,size=14,fill=white,bold=false,anchor='start') =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${bold?700:400}" text-anchor="${anchor}">${esc(s)}</text>\n`;
export const path = (d,color=green,w=1.6) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const shift = (x,y,content) => `<g transform="translate(${x} ${y})">${content}</g>\n`;
export const panel = (w,h) => rect(.5,.5,w-1,h-1,bg,12,border);
export const svg = (w,h,title,body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<title>${esc(title)}</title>
<g font-family="Consolas, 'Liberation Mono', 'DejaVu Sans Mono', monospace">
${body}</g>
</svg>\n`;
export function heading(label,sub='',size=17) {
  return repeat(6,i=>rect(23+i%3*8,24+Math.floor(i/3)*8,6,6,greens[[1,3,4,2,1,4][i]],1))
    + txt(56,37,label,size,white,true) + (sub?txt(72+label.length*size*.61,37,sub,13,muted):'');
}
export function legend(x,y) {
  return shift(x,y,txt(0,9,'Less',11,muted) + repeat(5,i=>rect(32+12*i,0,10,10,greens[i],1.4))+txt(98,9,'More',11,muted));
}
