import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import "./styles.css";

const queryClient = new QueryClient();
const api = async (path: string, options?: RequestInit) => {
  const response = await fetch(path, { ...options, headers: { "Content-Type": "application/json", ...options?.headers } });
  if (!response.ok) throw new Error((await response.json()).error || "Request failed");
  return response.json();
};

function Layout({ children }: { children: React.ReactNode }) {
  return <div className="shell"><aside><h1>Onboarding<br/>Reviewer</h1><nav><NavLink to="/">Dashboard</NavLink><NavLink to="/cases">Cases</NavLink><NavLink to="/reviews">Human Review</NavLink><NavLink to="/audit">Audit Trail</NavLink></nav><div className="synthetic">SYNTHETIC DEMO ONLY</div></aside><main>{children}</main></div>;
}

function Dashboard() {
  const cases = useQuery({ queryKey:["cases"], queryFn:()=>api("/api/cases") });
  const workflows = useQuery({ queryKey:["workflows"], queryFn:()=>api("/api/workflows") });
  const data = [
    { name:"Draft", value: (cases.data || []).filter((c:any)=>c.status==="DRAFT").length },
    { name:"Review", value:(cases.data || []).filter((c:any)=>c.status==="NEEDS_REVIEW").length },
    { name:"Terminal", value:(cases.data || []).filter((c:any)=>c.status==="COMPLETED").length }
  ];
  return <><header><p className="eyebrow">OPERATIONS</p><h2>Dashboard</h2></header><section className="metrics"><Metric label="Synthetic cases" value={cases.data?.length ?? 0}/><Metric label="Workflows" value={workflows.data?.length ?? 0}/><Metric label="Pending review" value={workflows.data?.filter((w:any)=>w.status==="NEEDS_REVIEW").length ?? 0}/></section><section className="card chart"><h3>Case workflow status</h3><ResponsiveContainer width="100%" height={280}><BarChart data={data}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="value" fill="#2563eb"/></BarChart></ResponsiveContainer></section></>;
}
function Metric({label,value}:{label:string,value:number}){return <div className="card metric"><span>{label}</span><strong>{value}</strong></div>}

function Cases() {
  const qc=useQueryClient();
  const navigate=useNavigate();
  const cases=useQuery({queryKey:["cases"],queryFn:()=>api("/api/cases")});
  const start=useMutation({mutationFn:(id:string)=>api(`/api/cases/${id}/workflows`,{method:"POST"}),onSuccess:()=>{qc.invalidateQueries({queryKey:["workflows"]});qc.invalidateQueries({queryKey:["cases"]});}});
  return <><header><p className="eyebrow">CASE MANAGEMENT</p><h2>Synthetic onboarding cases</h2></header><section className="grid">{(cases.data||[]).map((item:any)=><article className="card case" key={item.id}><div><span className={`badge ${item.customerType==="CORPORATE"?"corporate":""}`}>{item.customerType}</span><h3>{item.payload.customerProfile.name || "Corporate account"}</h3><p>{item.externalRef}</p></div><div className="actions"><button onClick={()=>navigate(`/cases/${item.id}`)}>Inspect</button><button className="primary" onClick={()=>start.mutate(item.id)} disabled={start.isPending}>Start review</button></div></article>)}</section></>;
}

function CaseDetails() {
  const id=location.pathname.split("/").pop();
  const caseQuery=useQuery({queryKey:["case",id],queryFn:()=>api(`/api/cases/${id}`)});
  const workflows=useQuery({queryKey:["case-workflows",id],queryFn:()=>api(`/api/workflows?caseId=${id}`)});
  if(!caseQuery.data) return <p>Loading case...</p>;
  const workflow=workflows.data?.[0];
  const state=workflow?.state;
  return <><header><p className="eyebrow">CASE DETAIL</p><h2>{caseQuery.data.payload.customerProfile.name || "Corporate account"}</h2></header><section className="card"><h3>Case information</h3><dl className="details"><dt>Status</dt><dd>{caseQuery.data.status}</dd><dt>Customer type</dt><dd>{caseQuery.data.customerType}</dd><dt>Autonomy mode</dt><dd>{caseQuery.data.autonomyMode}</dd></dl></section>{state&&<><section className="grid findings"><Result title="Document Completeness" result={state.documentResult}/><Result title="Identity Consistency" result={state.identityResult}/><Result title="Risk Indicator" result={state.riskResult}/></section><section className="card recommendation"><h3>Final recommendation</h3><span className="outcome">{state.recommendation?.recommendation}</span><p>{state.recommendation?.summary}</p><ul>{state.recommendation?.unresolvedIssues?.map((x:string)=><li key={x}>{x}</li>)}</ul></section></>}</>;
}
function Result({title,result}:{title:string,result:any}){return <article className="card"><h3>{title}</h3>{result?<><p className="score">{result.completenessScore ?? result.consistencyScore ?? result.riskScore}<small>/100</small></p><ul>{result.issues?.map((x:string)=><li key={x}>{x}</li>)}</ul><p>{result.reasoningSummary}</p></>:<p>Not executed</p>}</article>}

function Reviews() {
  const qc=useQueryClient();
  const reviews=useQuery({queryKey:["reviews"],queryFn:()=>api("/api/reviews")});
  const decide=useMutation({mutationFn:(body:any)=>api(`/api/reviews/${body.id}/decision`,{method:"POST",body:JSON.stringify({decision:body.decision,rationale:body.rationale,reviewer:"Demo Operator"})}),onSuccess:()=>{qc.invalidateQueries({queryKey:["reviews"]});qc.invalidateQueries({queryKey:["workflows"]});}});
  return <><header><p className="eyebrow">CONTROL CENTER</p><h2>Human review queue</h2></header><section className="grid">{(reviews.data||[]).map((review:any)=><article className="card" key={review.id}><h3>Workflow {review.workflowId.slice(0,8)}</h3><p>Status: {review.decision||"Awaiting decision"}</p>{!review.decision&&<div className="actions"><button className="primary" onClick={()=>decide.mutate({id:review.id,decision:"APPROVED",rationale:"Synthetic evidence reviewed and approved by operator."})}>Approve</button><button onClick={()=>decide.mutate({id:review.id,decision:"REJECTED",rationale:"Synthetic evidence rejected by operator."})}>Reject</button></div>}</article>)}</section></>;
}
function Audit() {
  const audits=useQuery({queryKey:["audits"],queryFn:()=>api("/api/audits")});
  return <><header><p className="eyebrow">GOVERNANCE</p><h2>Audit trail</h2></header><section className="card"><table><thead><tr><th>Time</th><th>Event</th><th>Actor</th></tr></thead><tbody>{(audits.data||[]).map((event:any)=><tr key={event.id}><td>{new Date(event.createdAt).toLocaleString()}</td><td>{event.eventType}</td><td>{event.actor}</td></tr>)}</tbody></table></section></>;
}

function App(){return <QueryClientProvider client={queryClient}><BrowserRouter><Layout><Routes><Route path="/" element={<Dashboard/>}/><Route path="/cases" element={<Cases/>}/><Route path="/cases/:id" element={<CaseDetails/>}/><Route path="/reviews" element={<Reviews/>}/><Route path="/audit" element={<Audit/>}/></Routes></Layout></BrowserRouter></QueryClientProvider>}
ReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><App/></React.StrictMode>);
