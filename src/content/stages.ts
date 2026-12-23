/** Estágios de uma empresa de tecnologia, do começo à grande organização. */
export const stages = [
  { name: "Early Stage", description: "Poucas pessoas, ainda procurando um produto que o mercado queira." },
  { name: "Growth Stage", description: "O produto já tem mercado, e o time e os clientes crescem rápido." },
  { name: "Scale-up", description: "Vários times trabalham ao mesmo tempo e precisam se coordenar." },
  { name: "Enterprise", description: "Organização grande, com muitas áreas, regras e auditorias." },
] as const;

export type Advice = "prioridade" | "avalie" | "espere";

/** Uma recomendação por estágio, na ordem de `stages`. */
export const practices: readonly { name: string; advice: readonly [Advice, Advice, Advice, Advice] }[] = [
  { name: "Kanban", advice: ["prioridade", "prioridade", "prioridade", "prioridade"] },
  { name: "Scrum", advice: ["avalie", "prioridade", "prioridade", "prioridade"] },
  { name: "Shape Up", advice: ["avalie", "prioridade", "prioridade", "avalie"] },
  { name: "Lean Startup", advice: ["prioridade", "prioridade", "avalie", "avalie"] },
  { name: "OKRs", advice: ["avalie", "prioridade", "prioridade", "prioridade"] },
  { name: "DRI", advice: ["prioridade", "prioridade", "prioridade", "prioridade"] },
  { name: "ADR", advice: ["prioridade", "prioridade", "prioridade", "prioridade"] },
  { name: "RFC", advice: ["avalie", "prioridade", "prioridade", "prioridade"] },
  { name: "RACI", advice: ["espere", "avalie", "prioridade", "prioridade"] },
  { name: "DACI", advice: ["avalie", "prioridade", "prioridade", "prioridade"] },
  { name: "TLC", advice: ["espere", "avalie", "prioridade", "prioridade"] },
  { name: "ARB", advice: ["espere", "avalie", "avalie", "prioridade"] },
  { name: "Team Topologies", advice: ["avalie", "prioridade", "prioridade", "prioridade"] },
  { name: "Flight Levels", advice: ["espere", "avalie", "prioridade", "prioridade"] },
  { name: "SAFe", advice: ["espere", "espere", "avalie", "avalie"] },
  { name: "FinOps", advice: ["avalie", "prioridade", "prioridade", "prioridade"] },
  { name: "SRE", advice: ["avalie", "prioridade", "prioridade", "prioridade"] },
  { name: "Platform Engineering", advice: ["espere", "avalie", "prioridade", "prioridade"] },
  { name: "COBIT", advice: ["espere", "espere", "avalie", "prioridade"] },
  { name: "ITIL", advice: ["espere", "avalie", "avalie", "prioridade"] },
];
