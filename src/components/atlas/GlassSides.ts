type Point = [number,number];
type Edge = {from:number;to:number;direction:number;tag:number;used?:boolean};

function simplify(points:Point[],tolerance:number):Point[]{
  if(points.length<3)return points;
  const keep=new Uint8Array(points.length);
  keep[0]=keep[points.length-1]=1;
  const ranges=[[0,points.length-1]];
  while(ranges.length){
    const [lo,hi]=ranges.pop()!;
    const [x,y]=points[lo],dx=points[hi][0]-x,dy=points[hi][1]-y;
    const len=dx*dx+dy*dy;
    let far=tolerance*tolerance,at=-1;
    for(let i=lo+1;i<hi;i++){
      const px=points[i][0]-x,py=points[i][1]-y;
      const t=len?Math.min(1,Math.max(0,(px*dx+py*dy)/len)):0;
      const d=(px-dx*t)**2+(py-dy*t)**2;
      if(d>far){far=d;at=i;}
    }
    if(at>=0){keep[at]=1;ranges.push([lo,at],[at,hi]);}
  }
  return points.filter((_,i)=>keep[i]);
}

function simplifyRing(points:Point[]){
  let far=0,mid=0;
  for(let i=1;i<points.length;i++){
    const d=(points[i][0]-points[0][0])**2+(points[i][1]-points[0][1])**2;
    if(d>far){far=d;mid=i;}
  }
  return simplify(points.slice(0,mid+1),1.34).slice(0,-1)
    .concat(simplify([...points.slice(mid),points[0]],1.34).slice(0,-1));
}

/** Trace the pixel boundary of each existing alpha island. The face is still
 * the raster artwork; this buffer supplies only the narrow physical edges. */
export function makeGlassSides(rgba:Uint8ClampedArray,labels:Uint16Array,w:number,h:number,parts:number[]){
  const stride=w+1;
  const selected=new Set(parts);
  const edges:Edge[]=[];
  const from=new Map<number,Edge[]>();
  const add=(a:number,b:number,direction:number,tag:number)=>{
    const edge={from:a,to:b,direction,tag};edges.push(edge);
    const next=from.get(a);if(next)next.push(edge);else from.set(a,[edge]);
  };
  const filled=(i:number,tag:number)=>labels[i]===tag&&rgba[4*i+3]>=128;
  for(let i=0;i<labels.length;i++){
    const tag=labels[i];if(!selected.has(tag)||!filled(i,tag))continue;
    const x=i%w,y=(i/w)|0,p=y*stride+x,p2=p+stride;
    if(y===0||!filled(i-w,tag))add(p,p+1,0,tag);
    if(x===w-1||!filled(i+1,tag))add(p+1,p2+1,1,tag);
    if(y===h-1||!filled(i+w,tag))add(p2+1,p2,2,tag);
    if(x===0||!filled(i-1,tag))add(p2,p,3,tag);
  }
  const decoded=(i:number):Point=>[i%stride,(i/stride)|0];
  const output:number[]=[];
  const order=[1,0,3,2];
  const sizes=[[.5,0],[.29,.6],[-.29,.6],[-.5,0]];
  const edgeNormal=(a:Point,b:Point):Point=>{
    const x=b[0]-a[0],y=b[1]-a[1],length=Math.hypot(x,y)||1;return [y/length,-x/length];
  };
  const bisect=(a:Point,b:Point):Point=>{
    const x=a[0]+b[0],y=a[1]+b[1],length=Math.hypot(x,y)||1;return [x/length,y/length];
  };
  const emit=(point:Point,offset:Point,layer:number,normal:Point,nz:number,island:number)=>{
    const [z,r]=sizes[layer],f=Math.sqrt(1-nz*nz);
    output.push((point[0]+offset[0]*r)/w,(point[1]+offset[1]*r)/h,z,normal[0]*f,-normal[1]*f,nz,island);
  };
  for(const seed of edges){
    if(seed.used)continue;
    const path:Point[]=[];
    let item:Edge|undefined=seed,closed=false;
    while(item&&!item.used){
      item.used=true;path.push(decoded(item.from));
      if(item.to===seed.from){closed=true;break;}
      const transit:Edge=item;
      const choices=from.get(transit.to);
      item=choices&&order.map(t=>choices.find(n=>!n.used&&n.tag===seed.tag&&n.direction===(transit.direction+t)%4)).find(Boolean);
    }
    if(!closed||path.length<22)continue;
    const contour=simplifyRing(path),length=contour.length,island=parts.indexOf(seed.tag);
    if(length<3)continue;
    const normals=contour.map((p,i)=>edgeNormal(p,contour[(i+1)%length]));
    const corners=normals.map((n,i)=>bisect(normals[(i+length-1)%length],n));
    for(let i=0;i<length;i++){
      const j=(i+1)%length,p=contour[i],q=contour[j],n=normals[i];
      const prev=normals[(i+length-1)%length],next=normals[j];
      const softened=(other:Point)=>n[0]*other[0]+n[1]*other[1]>.84?bisect(n,other):n;
      const na=softened(prev),nb=softened(next);
      for(let layer=0;layer<3;layer++){
        const nz=[.68,0,-.68][layer];
        emit(p,corners[i],layer,na,nz,island);emit(q,corners[j],layer,nb,nz,island);emit(p,corners[i],layer+1,na,nz,island);
        emit(p,corners[i],layer+1,na,nz,island);emit(q,corners[j],layer,nb,nz,island);emit(q,corners[j],layer+1,nb,nz,island);
      }
    }
  }
  return new Float32Array(output);
}
