export const fanGeometry = { width: 380, height: 750, radius: 360, hub: 82, x: 8, y: 375 };
export function fanPoint(angle: number, radius: number) { const radians=angle*Math.PI/180;return {x:8+Math.cos(radians)*radius,y:375+Math.sin(radians)*radius}; }
export function fanSection(index: number, count: number) {
 const start=-90+index*180/count,end=-90+(index+1)*180/count;
 const a=fanPoint(start,360),b=fanPoint(end,360),c=fanPoint(end,82),d=fanPoint(start,82);
 return {path:`M${a.x} ${a.y} A360 360 0 0 1 ${b.x} ${b.y} L${c.x} ${c.y} A82 82 0 0 0 ${d.x} ${d.y} Z`,center:fanPoint((start+end)/2,225),divider:`M${d.x} ${d.y} L${a.x} ${a.y}`};
}
