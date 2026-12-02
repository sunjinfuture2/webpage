// Owner-requested retirement. Use the existing project trash convention; preserve linked business records.
import {auditWrite} from './audit-service.mjs';
export function retireAIProjects(w){
 const key='meta:migration:retire-ai-projects-20261202';if(w.get(key))return;
 w.ctx.storage.transactionSync(()=>{
  if(w.get(key))return;
  const settings=w.get('meta:settings')||{},trash={...(settings.projTrash||{})},at=new Date().toISOString(),removed=[];
  for(const id of ['ai-application-test','ai-upload-test']){const project=w.get('project:'+id);if(!project)continue;
   trash[id]={project,at,by:'system'};w.sql.exec('DELETE FROM records WHERE id=?','project:'+id);removed.push(id);
   auditWrite(w,{actor:{id:'system',name:'시스템',role:'시스템',snapshot:true},requestId:'retire-ai-projects-20261202',ip:'',ua:''},{kind:'page.trash',targetId:'project:'+id,targetName:project.full||project.tag||id,note:'사용자 요청으로 AI 테스트 프로젝트 삭제 및 AI 작성 기능 종료'});
  }
  if(removed.length)w.put('meta:settings',{...settings,projTrash:trash});
  w.put(key,{at,removed});
 });
}
