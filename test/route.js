// injected: simple route over road graph (same for old and new builds)
window.routeTo=function(me,tg){const N=nodes.length,cost=new Float32Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N);
for(const n of nodes){const dd=dist(n,tg);if(dd<520)cost[n.i]=dd*1.4}
for(;;){let bi=-1,bc=1e9;for(let i=0;i<N;i++)if(!done[i]&&cost[i]<bc){bc=cost[i];bi=i}if(bi<0)break;done[bi]=1;for(const e of nodes[bi].e){const nc=bc+dist(nodes[bi],e);if(nc<cost[e.i]){cost[e.i]=nc;prev[e.i]=bi}}}
let best=-1,bv=1e9;for(const n of nodes){const dd=dist(n,me);if(dd>420)continue;const v=dd*1.4+cost[n.i];if(v<bv){bv=v;best=n.i}}
const pts=[];let i=best;while(i>=0){pts.push(nodes[i]);i=prev[i]}pts.push(tg);return pts}
