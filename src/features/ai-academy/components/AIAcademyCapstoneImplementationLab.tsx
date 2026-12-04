import { useMemo, useState } from 'react';
import { Boxes, Code2, FileCheck2, GitBranch, LockKeyhole, Server, ShieldCheck } from 'lucide-react';
import { buildCapstoneImplementationBlueprint, CAPSTONE_PROJECTS, getCapstoneProject, type CapstoneId } from '../services/aiAcademyIndustryCapstones';

export function AIAcademyCapstoneImplementationLab() {
  const [selected,setSelected]=useState<CapstoneId>('enterprise-rag');
  const project=getCapstoneProject(selected);
  const blueprint=useMemo(()=>buildCapstoneImplementationBlueprint(project),[project]);
  const groups=[
    {title:'Repository scaffold',icon:Code2,items:blueprint.repositoryTree},
    {title:'HTTP API contracts',icon:FileCheck2,items:blueprint.apiContracts.map(x=>x.method+' '+x.path+' — '+x.purpose+' | Auth: '+x.authorization)},
    {title:'Versioned domain events',icon:GitBranch,items:blueprint.eventContracts},
    {title:'Local reference topology',icon:Server,items:blueprint.localServices},
    {title:'Acceptance test plan',icon:Boxes,items:blueprint.acceptanceSuite},
    {title:'Security baseline',icon:LockKeyhole,items:blueprint.securityControls},
    {title:'Environment template (names only)',icon:ShieldCheck,items:blueprint.environmentTemplate},
    {title:'Operations and recovery runbook',icon:FileCheck2,items:blueprint.operationsRunbook}
  ];
  return <section className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-5">
    <div className="flex flex-wrap justify-between gap-3"><div><div className="flex items-center gap-2 text-xs font-bold tracking-wider text-sky-700 dark:text-sky-300"><Boxes className="w-4 h-4"/> PHASE 10.5 · IMPLEMENTATION BLUEPRINT</div><h2 className="text-xl sm:text-2xl font-bold mt-2">From capstone brief to executable engineering plan</h2><p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-3xl leading-6">Generate a project-specific repository scaffold, API/event contracts, local service topology, security baseline, test pyramid and operations runbook. This is a reference blueprint, not an auto-deployed application.</p></div><span className="text-xs rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 px-3 py-2">Local-first reference</span></div>
    <label className="block text-xs font-semibold">Select industry project<select value={selected} onChange={e=>setSelected(e.target.value as CapstoneId)} className="block w-full sm:max-w-xl mt-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2.5">{CAPSTONE_PROJECTS.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4"><div className="text-sm font-bold">{project.title}</div><p className="text-xs text-slate-500 mt-1">{project.problem}</p><p className="text-[11px] text-slate-500 mt-2">Milestones: {project.milestones.map(m=>m.title).join(' → ')}</p></div>
    <div className="grid lg:grid-cols-2 gap-4">{groups.map(group=><div key={group.title} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4"><h3 className="font-bold text-sm flex items-center gap-2"><group.icon className="w-4 h-4"/>{group.title}</h3><ul className="mt-3 space-y-2">{group.items.map((item,i)=><li key={item} className="text-xs leading-5 text-slate-600 dark:text-slate-300 flex gap-2"><span className="font-mono text-sky-700 dark:text-sky-300">{String(i+1).padStart(2,'0')}</span><span className="break-words">{item}</span></li>)}</ul></div>)}</div>
    <p className="text-[11px] text-slate-500">Local default uses synthetic data and fake model adapters. No cloud resources, provider credentials, customer data, or paid services are required. Replace placeholders only in your own local environment after threat-model and cost review.</p>
  </section>;
}
