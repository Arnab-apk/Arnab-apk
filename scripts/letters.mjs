const glyphs={
  A:[14,17,17,31,17,17,17],r:[0,0,22,25,16,16,16],n:[0,0,30,17,17,17,17],
  a:[0,0,14,1,15,17,15],b:[16,16,30,17,17,17,30],M:[17,27,21,21,17,17,17],
  d:[1,1,15,17,17,17,15],l:[12,4,4,4,4,4,14],' ':[0,0,0,0,0,0,0]
};

export function lit(row,col) {
  const k=col-1;
  const code=glyphs['Arnab Mandal'[Math.floor(k/6)]]?.[row]||0;
  return k>=0 && k%6<5 && Boolean(code & (16 >> (k%6)));
}
