const test=require("node:test");
const assert=require("node:assert/strict");
const {tierForOverall,normalizeDatabase}=require("../js/fifa17PlayerDatabase.js");

test("rating tiers use Pack Game's exact boundaries",()=>{
  assert.equal(tierForOverall(44),null);
  assert.equal(tierForOverall(45),"bronze");
  assert.equal(tierForOverall(63),"bronze");
  assert.equal(tierForOverall(64),"bronze");
  assert.equal(tierForOverall(65),"silver");
  assert.equal(tierForOverall(74),"silver");
  assert.equal(tierForOverall(75),"gold");
  assert.equal(tierForOverall(99),"gold");
});

test("normalizes a player and resolves club, league, and nationality",()=>{
  const source={
    roster:170002,
    source:{url:"source.csv",sha256:"abc"},
    count:1,
    leagues:["Premier League"],
    nations:["England"],
    clubs:[["Arsenal",0]],
    cols:{id:[1],n:["Example Player"],f:["Example Full Name"],o:[75],p:[80],pos:["ST,CF"],c:[0],na:[0],a:[24]}
  };
  const result=normalizeDatabase(source);
  assert.equal(result.playerCount,1);
  assert.deepEqual(result.players[0],{
    playerId:1,name:"Example Player",fullName:"Example Full Name",
    overall:75,potential:80,tier:"gold",positions:["ST","CF"],
    nationality:"England",age:24,club:{name:"Arsenal",league:"Premier League"}
  });
  assert.equal(source.cols.pos[0],"ST,CF","source snapshot must not be mutated");
});

test("represents free agents without inventing a club or league",()=>{
  const source={
    roster:170002,source:{},count:1,leagues:["Premier League"],nations:["England"],clubs:[],
    cols:{id:[2],n:["Free Agent"],f:[0],o:[63],p:[65],pos:["CM"],c:[-1],na:[0],a:[30]}
  };
  assert.equal(normalizeDatabase(source).players[0].club,null);
  assert.equal(normalizeDatabase(source).players[0].fullName,null);
});

test("rejects duplicate player IDs",()=>{
  const source={
    roster:170002,source:{},count:2,leagues:["Premier League"],nations:["England"],clubs:[],
    cols:{id:[1,1],n:["One","Two"],f:[0,0],o:[60,60],p:[60,60],pos:["ST","ST"],c:[-1,-1],na:[0,0],a:[20,20]}
  };
  assert.throws(()=>normalizeDatabase(source),/duplicate player ID/);
});

test("rejects malformed position codes and broken lookup references",()=>{
  const source={
    roster:170002,source:{},count:1,leagues:["Premier League"],nations:["England"],clubs:[],
    cols:{id:[1],n:["One"],f:[0],o:[60],p:[60],pos:["NOT_A_POSITION"],c:[-1],na:[0],a:[20]}
  };
  assert.throws(()=>normalizeDatabase(source),/invalid position/);
  source.cols.pos[0]="ST";
  source.cols.na[0]=3;
  assert.throws(()=>normalizeDatabase(source),/invalid nationality reference/);
});
