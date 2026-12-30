const {test,expect}=require('@playwright/test');
test('contours des notes et pièces sur cases claires et foncées',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('supachess-level-diagnostic','{"active":false,"endedEarly":true}'));
 await page.goto('/index.html',{waitUntil:'domcontentloaded'});
 const result=await page.evaluate(()=>{
  boardUI.dots=['10!','3?!'].map((label,i)=>({label,square:i?'d4':'e4',quality:i?'mid':'best',evaluation:'+0.15'}));
  boardUI.render(state.chess);
  const marks=[...document.querySelectorAll('#board .cdot .board-bubble-grade')].map(el=>{
   const s=getComputedStyle(el);
   return [el.textContent,s.webkitTextStrokeColor,parseFloat(s.webkitTextStrokeWidth),s.paintOrder,s.webkitTextFillColor];
  });
  const pieces=['flat','outline','club','ivory'].map(theme=>{
    document.documentElement.dataset.pieceTheme=theme;
    return ['w','b'].map(c=>{
     const s=getComputedStyle(document.querySelector('#board .piece.'+c));
     return ['club','ivory'].includes(theme)?s.filter.includes('drop-shadow')&&s.backgroundImage!=='none':s.webkitTextStrokeColor==='rgb(0, 0, 0)'&&parseFloat(s.webkitTextStrokeWidth)>0;
    });
  });
  return {marks,pieces};
 });
 expect(result.marks.map(m=>m[0]).sort()).toEqual(['10!','3?!']);
 for(const [,color,width,order,fill] of result.marks){
  expect(color).toBe('rgb(0, 0, 0)');
  expect(width).toBeGreaterThanOrEqual(1.5);
  expect(order).toMatch(/^stroke/);
  expect(fill).toBe('rgb(255, 255, 255)');
 }
 expect(result.pieces.flat()).toEqual(Array(8).fill(true));
});

test('notes mobiles à la jointure sans masquer le centre ni bloquer le toucher',async({page})=>{
 await page.setViewportSize({width:375,height:812});
 await page.goto('/index.html',{waitUntil:'domcontentloaded'});
 const errors=await page.evaluate(()=>{
  const errors=[];
  for(const flipped of [false,true]){
   boardUI.flipped=flipped;
   boardUI._syncLayout();
   const board=document.querySelector('#board').getBoundingClientRect();
   for(const square of ['a1','h1','a8','h8','d2','e7']){
    const cell=boardUI.cells.get(square).cell;
    const rect=cell.getBoundingClientRect();
    const el=boardUI.cells.get(square).played;
    el.className='played-move-bubble tone-best';
    el.firstElementChild.textContent='10!';
    el.lastElementChild.textContent='+0.15';
    const box=el.getBoundingClientRect();
    const edge=rect.right>board.right-8?rect.left:rect.right;
    if(Math.abs((box.left+box.right)/2-edge)>1 || box.left<board.left || box.right>board.right || box.top<board.top || box.bottom>board.bottom || box.width>=rect.width || getComputedStyle(el).pointerEvents!=='none')errors.push({square,flipped,box:box.toJSON(),rect:rect.toJSON()});
    el.className='';
    const stack=boardUI.cells.get(square).stack;
    stack.className='cdot-stack multiple';
    stack.replaceChildren(...['10!', '3?!', '8✓'].map(label=>{
     const badge=document.createElement('span');
     badge.className='cdot tone-best';
     appendBoardBubbleText(badge,label,'+0.15');
     return badge;
    }));
    const pile=stack.getBoundingClientRect();
    if(pile.top<board.top || pile.bottom>board.bottom || pile.left<board.left || pile.right>board.right)errors.push({square,flipped,pile:pile.toJSON()});
    stack.replaceChildren();
    stack.className='';
   }
  }
  return errors;
 });
 expect(errors).toEqual([]);
});
