import {conversationArchive,ARCHIVE_CHUNK_SIZE,type ArchivedMessage} from '../storage/conversationArchive.js';

/** Read bounded source turns by chunk metadata, preserving absolute message indices. */
export function archiveTurnRange<T extends ArchivedMessage>(scope:string,from:number,to:number,maximumMessages=256) {
  const info=conversationArchive.info(scope);
  let turn=0,chunk=0;
  // Turn 1 includes the opening before the first player message. A freshly
  // saved opening has zero turns; skipping its zero-turn chunk makes the
  // first reply look like an incomplete archive and falsely returns 413.
  while(from>1&&chunk<info.chunkTurns.length&&turn+info.chunkTurns[chunk]<from)turn+=info.chunkTurns[chunk++];
  const messages:T[]=[];let fromMessage=-1,toMessage=-1,reachedEnd=false;
  outer:for(let start=chunk*ARCHIVE_CHUNK_SIZE;start<info.count;start+=ARCHIVE_CHUNK_SIZE) {
    const rows=conversationArchive.range<T>(scope,start,Math.min(info.count,start+ARCHIVE_CHUNK_SIZE));
    // A missing chunk is not a complete range merely because a later chunk
    // reaches the archive end, including chunks with no player messages.
    if(rows.length!==Math.min(ARCHIVE_CHUNK_SIZE,info.count-start))return {messages,fromMessage,toMessage,complete:false,info};
    for(let i=0;i<rows.length;i++) {
      const m=rows[i];if(m.role==='user')turn++;
      if(turn>to){reachedEnd=true;break outer;}
      if(turn>=from||from===1&&turn===0){
        if(messages.length>=maximumMessages)break outer;
        if(fromMessage<0)fromMessage=start+i;
        messages.push(m);toMessage=start+i+1;
      }
    }
    if(start+rows.length>=info.count)reachedEnd=true;
  }
  return {messages,fromMessage,toMessage,complete:reachedEnd,info};
}
