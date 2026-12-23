/** O caminho de uma requisição `GET /users/5` pelo NestJS, na ordem em que as etapas rodam. */
export const cycleStages = [
  { id: "middleware", name: "Middleware", role: "portão de entrada" },
  { id: "guard", name: "Guard", role: "pode entrar?" },
  { id: "antes", name: "Interceptor", role: "antes do controller" },
  { id: "pipe", name: "Pipe", role: "valida e converte" },
  { id: "controller", name: "Controller", role: "recebe e delega" },
  { id: "service", name: "Service", role: "regra de negócio" },
  { id: "depois", name: "Interceptor", role: "depois do controller" },
  { id: "filter", name: "Exception Filter", role: "só quando há erro" },
  { id: "response", name: "Response", role: "volta ao client" },
] as const;

export type StageId = (typeof cycleStages)[number]["id"];
export type StageState = "espera" | "atual" | "passou" | "falhou" | "pulada";

export interface CycleFrame {
  stage: StageId;
  message: string;
  failed: boolean;
}

export interface CycleScenario {
  name: string;
  frames: CycleFrame[];
}

const success: [StageId, string][] = [
  ["middleware", "GET /users/5 chega. O middleware registra o acesso e chama next()."],
  ["guard", "O guard encontra um token válido e deixa passar."],
  ["antes", "O interceptor começa a contar o tempo da rota."],
  ["pipe", "O pipe converte o texto \"5\" no número 5."],
  ["controller", "O controller recebe o id 5 e chama o service."],
  ["service", "O service busca o usuário 5 no banco."],
  ["depois", "O interceptor embrulha o resultado em { data: ... }."],
  ["response", "200 OK. Nada deu errado, então o filter nem foi chamado."],
];

/** Repete o caminho feliz até `stage`, onde ocorre a falha, e segue direto para o filter. */
function failAt(stage: StageId, reason: string, handled: string, response: string): CycleFrame[] {
  const before = success.slice(0, success.findIndex(([id]) => id === stage));
  return [
    ...before.map(([id, message]) => ({ stage: id, message, failed: false })),
    { stage, message: reason, failed: true },
    { stage: "filter", message: handled, failed: false },
    { stage: "response", message: response, failed: false },
  ];
}

export const cycleScenarios: CycleScenario[] = [
  { name: "Tudo certo", frames: success.map(([stage, message]) => ({ stage, message, failed: false })) },
  {
    name: "Sem token",
    frames: failAt(
      "guard",
      "O guard não encontra o token e lança uma UnauthorizedException.",
      "O filter transforma a exceção em uma resposta de erro.",
      "401 Unauthorized. O controller nem ficou sabendo.",
    ),
  },
  {
    name: "ID inválido",
    frames: failAt(
      "pipe",
      "O id veio como \"abc\". O pipe não consegue converter e lança um erro.",
      "O filter transforma a exceção em uma resposta de erro.",
      "400 Bad Request. O método do controller não chegou a rodar.",
    ),
  },
  {
    name: "Erro no service",
    frames: failAt(
      "service",
      "O banco caiu, e o service lança um erro inesperado.",
      "O filter esconde o detalhe do cliente e devolve um erro genérico.",
      "500 Internal Server Error, no mesmo formato dos outros erros.",
    ),
  },
];

/** Situação de cada etapa no quadro `index`. Depois de uma falha, as etapas não visitadas ficam puladas. */
export function stageStates(frames: CycleFrame[], index: number): Record<StageId, StageState> {
  const visited = frames.slice(0, index + 1);
  const current = cycleStages.findIndex(({ id }) => id === frames[index].stage);
  const entries = cycleStages.map(({ id }, position): [StageId, StageState] => {
    const step = visited.findIndex(({ stage }) => stage === id);
    if (step < 0) return [id, position < current ? "pulada" : "espera"];
    if (visited[step].failed) return [id, "falhou"];
    return [id, step === index ? "atual" : "passou"];
  });
  return Object.fromEntries(entries) as Record<StageId, StageState>;
}
