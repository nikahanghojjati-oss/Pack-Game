(function(root,factory){
  const api=factory();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else root.PackGameFifa17Players=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";

  const POSITION_CODES=new Set(["GK","RB","CB","LB","RWB","LWB","CDM","CM","CAM","RM","LM","RW","LW","CF","ST"]);

  function tierForOverall(overall){
    if(!Number.isInteger(overall))throw new TypeError("overall must be an integer");
    if(overall>=45&&overall<=63)return "bronze";
    if(overall>=64&&overall<=74)return "silver";
    if(overall>=75&&overall<=99)return "gold";
    return null;
  }

  function normalizeDatabase(snapshot){
    if(!snapshot||!snapshot.cols||!Number.isInteger(snapshot.count))throw new TypeError("invalid FIFA 17 source snapshot");
    const c=snapshot.cols;
    const required=["id","n","f","o","p","pos","c","na","a"];
    for(const key of required){
      if(!Array.isArray(c[key])||c[key].length!==snapshot.count)throw new Error("invalid source column: "+key);
    }
    if(!Array.isArray(snapshot.clubs)||!Array.isArray(snapshot.leagues)||!Array.isArray(snapshot.nations))throw new Error("missing FIFA 17 lookup tables");

    const ids=new Set();
    const players=new Array(snapshot.count);
    for(let i=0;i<snapshot.count;i++){
      const id=c.id[i],name=c.n[i],overall=c.o[i],potential=c.p[i],age=c.a[i];
      if(!Number.isInteger(id)||id<=0||ids.has(String(id)))throw new Error("invalid or duplicate player ID at row "+i);
      ids.add(String(id));
      if(typeof name!=="string"||!name.trim())throw new Error("missing player name at row "+i);
      if(!Number.isInteger(overall)||overall<1||overall>99)throw new Error("invalid overall at row "+i);
      if(!Number.isInteger(potential)||potential<1||potential>99)throw new Error("invalid potential at row "+i);
      if(!Number.isInteger(age)||age<16||age>60)throw new Error("invalid age at row "+i);

      const positions=String(c.pos[i]).split(",");
      if(!positions.length||positions.some(p=>!POSITION_CODES.has(p)))throw new Error("invalid position at row "+i);
      const nationalityIndex=c.na[i];
      if(!Number.isInteger(nationalityIndex)||nationalityIndex<0||nationalityIndex>=snapshot.nations.length)throw new Error("invalid nationality reference at row "+i);
      const clubIndex=c.c[i];
      let club=null;
      if(clubIndex!==-1){
        if(!Number.isInteger(clubIndex)||clubIndex<0||clubIndex>=snapshot.clubs.length)throw new Error("invalid club reference at row "+i);
        const entry=snapshot.clubs[clubIndex];
        if(!Array.isArray(entry)||typeof entry[0]!=="string"||!Number.isInteger(entry[1])||entry[1]<0||entry[1]>=snapshot.leagues.length)throw new Error("invalid club/league lookup at row "+i);
        club={name:entry[0],league:snapshot.leagues[entry[1]]};
      }
      players[i]={
        playerId:id,
        name:name.trim(),
        fullName:typeof c.f[i]==="string"&&c.f[i].trim()?c.f[i].trim():null,
        overall,
        potential,
        tier:tierForOverall(overall),
        positions,
        nationality:snapshot.nations[nationalityIndex],
        age,
        club
      };
    }
    return {
      schemaVersion:1,
      game:"FIFA 17",
      sourceRoster:snapshot.roster,
      source:snapshot.source,
      playerCount:players.length,
      players
    };
  }

  return {tierForOverall,normalizeDatabase};
});
