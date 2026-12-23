"use client";

import { CircleCheck, RotateCcw, Send } from "lucide-react";
import { useEffect, useReducer, type CSSProperties } from "react";
import {
  initialSimulation,
  isRunning,
  simulationReducer,
  simulationTimeline,
  type ConsumerId,
  type ConsumerStatus,
  type SimulationState,
} from "@/lib/event-simulation";
import { Arrow, CubeGlyph, Label, Node, strokeOf } from "../diagrams/primitives";

const consumers: { id: ConsumerId; service: string; subscription: string; y: number; done: string }[] = [
  { id: "notificacoes", service: "Notificações", subscription: "assinatura-notificacoes", y: 50, done: "Aviso preparado" },
  { id: "estoque", service: "Estoque", subscription: "assinatura-estoque", y: 170, done: "Itens reservados" },
];

const statusText: Record<ConsumerStatus, string> = {
  aguardando: "Aguardando evento",
  recebendo: "Recebendo evento",
  processando: "Processando",
  concluido: "Concluído",
};

function describe({ event, consumers: status }: SimulationState): string {
  if (event === "nenhum") return "Nenhum pedido publicado. Os consumidores aguardam eventos.";
  if (event === "publicando") return "O serviço de pedidos publicou PedidoCriado e já pode seguir com outro trabalho.";
  if (event === "no-broker") return "O broker recebeu PedidoCriado e encontrou duas assinaturas.";
  if (status.notificacoes === "recebendo") return "Cada assinatura recebe a própria cópia do evento.";
  if (status.notificacoes === "processando") return "Os dois consumidores processam ao mesmo tempo, sem esperar um pelo outro.";
  if (status.estoque === "processando") return "Notificações terminou. Estoque continua no próprio ritmo.";
  return "Os dois consumidores concluíram. O serviço de pedidos não precisou conhecer nenhum deles.";
}

function EventToken({ x, y, dx, dy }: { x: number; y: number; dx: number; dy: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="evento" style={{ "--dx": `${dx}px`, "--dy": `${dy}px` } as CSSProperties}>
        <circle r={13} fill="var(--verde)" opacity={0.2} />
        <rect x={-9} y={-6.5} width={18} height={13} rx={2} fill="var(--verde)" />
        <path d="M-8 -5.5L0 1L8 -5.5" fill="none" stroke="var(--fundo)" strokeWidth={1.4} />
      </g>
    </g>
  );
}

export function EventDemo() {
  const [state, dispatch] = useReducer(simulationReducer, initialSimulation);
  const { orderNumber, event } = state;
  const running = isRunning(state);

  useEffect(() => {
    if (orderNumber === 0) return;
    const timers = simulationTimeline.map(({ at, action }) => setTimeout(() => dispatch(action), at));
    return () => timers.forEach(clearTimeout);
  }, [orderNumber]);

  return (
    <div>
      <p className="mb-4 inline-block rounded-full border border-linha-forte px-3 text-[14px] text-texto-2">
        Simulação local: nenhum serviço real é chamado
      </p>
      <svg
        viewBox="0 0 400 220"
        role="img"
        aria-label="O serviço de pedidos publica no broker, que entrega uma cópia do evento para notificações e outra para estoque."
        className="diagram mx-auto max-w-[620px]"
      >
        <Node x={52} y={110} w={100} h={58} />
        <CubeGlyph x={52} y={96} size={17} />
        <Label x={52} y={121} size={12.5}>Pedidos</Label>
        <Arrow points={[[102, 110], [147, 110]]} />
        <Node x={200} y={110} w={104} h={72} tone="lilas" radius={10} />
        <g fill="none" stroke={strokeOf("lilas")} strokeWidth={1.4}>
          <ellipse cx={200} cy={88} rx={12} ry={4} />
          <path d="M188 88V101A12 4 0 0 0 212 101V88" />
        </g>
        <Label x={200} y={118} size={12.5}>Broker</Label>
        <Label x={200} y={133} size={11} muted>tópico pedidos</Label>
        {consumers.map(({ id, service, y }) => {
          const middle = y < 110 ? 96 : 124;
          const status = state.consumers[id];
          return (
            <g key={id}>
              <Arrow points={[[252, middle], [293, y]]} />
              <Node x={346} y={y} w={104} h={58} tone={status === "aguardando" ? "neutro" : "verde"} />
              <CubeGlyph x={346} y={y - 14} size={17} color={status === "aguardando" ? "var(--texto-2)" : "var(--verde)"} />
              <Label x={346} y={y + 11} size={12.5}>{service}</Label>
            </g>
          );
        })}
        {(event === "publicando" || event === "no-broker") && (
          <EventToken key={orderNumber} x={102} y={78} dx={98} dy={-24} />
        )}
        {event === "entregue" &&
          consumers.map(({ id, y }) =>
            state.consumers[id] === "concluido" ? null : (
              <EventToken key={`${orderNumber}-${id}`} x={200} y={54} dx={100} dy={y - 29 - 54} />
            ),
          )}
        {event !== "nenhum" && (
          <Label x={52} y={156} size={11} mono>PedidoCriado</Label>
        )}
        {event !== "nenhum" && (
          <Label x={52} y={171} size={11} muted>{`pedido ${orderNumber}`}</Label>
        )}
      </svg>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {consumers.map(({ id, service, subscription, done }) => {
          const status = state.consumers[id];
          const isDone = status === "concluido";
          return (
            <li key={id} data-consumer={id} data-status={status} className="rounded-lg border border-linha bg-superficie px-4 py-3">
              <p className="font-bold text-texto">{service}</p>
              <p className="font-mono text-[13px] leading-5 break-all">{subscription}</p>
              <p className={`mt-1 flex items-center gap-2 text-[15px] ${isDone ? "text-verde" : status === "aguardando" ? "" : "text-lilas"}`}>
                {isDone ? (
                  <CircleCheck size={16} aria-hidden="true" />
                ) : (
                  <span aria-hidden="true" className={`size-2.5 rounded-full border border-current ${status === "aguardando" ? "" : "bg-current"}`} />
                )}
                {statusText[status]}
                {isDone && `: ${done.toLowerCase()}`}
              </p>
            </li>
          );
        })}
      </ul>

      <p role="status" className="mt-4 min-h-[56px] text-texto">{describe(state)}</p>

      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" aria-disabled={running} onClick={() => dispatch({ type: "publicar" })} className="botao botao-principal">
          <Send size={16} aria-hidden="true" />
          Publicar pedido
        </button>
        <button type="button" onClick={() => dispatch({ type: "reiniciar" })} className="botao">
          <RotateCcw size={16} aria-hidden="true" />
          Reiniciar
        </button>
      </div>
    </div>
  );
}
