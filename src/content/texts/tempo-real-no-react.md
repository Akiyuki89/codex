> [!definicao]
>
> **Tempo real** é a tela mudar **sem a pessoa pedir**. Há três caminhos: **perguntar** de tempos em tempos (*polling*), **ouvir** o servidor (*SSE*) ou **conversar** com ele (*WebSocket*).

> [!analogia] A viagem de carro
>
> “Já chegamos?”, pergunta a criança a cada cinco minutos: isso é *polling*. O pai que vai narrando “passamos a ponte… faltam dez quilômetros” é o *SSE*: só ele fala. Uma ligação de telefone com a avó, com os dois falando quando querem, é o *WebSocket*.

```animacao
ja-chegamos-react
```

## Qual usar?

| | Quem fala | Reconecta sozinho | Bom para |
| --- | --- | --- | --- |
| Polling | A tela pergunta | Não há conexão | Status de um pedido, painel a cada minuto |
| SSE | O servidor | Sim | Avisos, placar, texto que vai chegando |
| WebSocket | Os dois | Não | Chat, jogo, edição em conjunto |

Comece pela primeira linha e desça só se precisar.

## Polling: uma linha

```tsx Pedido.tsx
import { useQuery } from "@tanstack/react-query";

export function Pedido({ buscar }: { buscar: () => Promise<string> }) {
  const { data } = useQuery({
    queryKey: ["pedido"],
    queryFn: buscar,
    refetchInterval: (consulta) =>
      consulta.state.data === "entregue" ? false : 5000, // para quando acabar
  });

  return <p>Pedido: {data ?? "…"}</p>;
}
```

Com a aba escondida, o TanStack Query para de perguntar. Quando ela volta, ele recomeça.

## SSE: só ouvir

O navegador tem o `EventSource`, que mantém a conexão e **tenta de novo sozinho** se ela cair:

```tsx Placar.tsx
import { useEffect, useState } from "react";

export function Placar({ jogoId }: { jogoId: string }) {
  const [placar, setPlacar] = useState("0 x 0");

  useEffect(() => {
    const fonte = new EventSource(`/api/jogos/${jogoId}/ao-vivo`);
    fonte.onmessage = (evento) => setPlacar(evento.data);
    return () => fonte.close();
  }, [jogoId]);

  return <p aria-live="polite">{placar}</p>;
}
```

O `aria-live="polite"` pede ao leitor de tela que anuncie a mudança quando houver uma pausa.

## WebSocket: conversar

```ts useSala.ts
import { useEffect, useRef, useState } from "react";

export function useSala(salaId: string) {
  const [mensagens, setMensagens] = useState<string[]>([]);
  const [ligado, setLigado] = useState(false);
  const socket = useRef<WebSocket>(null);

  useEffect(() => {
    let espera = 1000;
    let timer: ReturnType<typeof setTimeout>;
    let encerrado = false;

    function ligar() {
      const ws = new WebSocket(`wss://exemplo.com/salas/${salaId}`);
      socket.current = ws;

      ws.onopen = () => {
        espera = 1000;
        setLigado(true);
      };
      ws.onmessage = (evento) => setMensagens((m) => [...m, evento.data]);
      ws.onclose = () => {
        if (encerrado) return;
        setLigado(false);
        timer = setTimeout(ligar, espera);
        espera = Math.min(espera * 2, 30_000); // espera cada vez mais
      };
    }

    ligar();
    return () => {
      encerrado = true;
      clearTimeout(timer);
      socket.current?.close();
    };
  }, [salaId]);

  return { mensagens, ligado, enviar: (texto: string) => socket.current?.send(texto) };
}
```

```tsx Sala.tsx
import { useSala } from "./useSala";

export function Sala({ salaId }: { salaId: string }) {
  const { mensagens, ligado, enviar } = useSala(salaId);

  return (
    <>
      <p role="status">{ligado ? "Conectado" : "Reconectando…"}</p>
      <ul>{mensagens.map((texto, i) => <li key={i}>{texto}</li>)}</ul>
      <button disabled={!ligado} onClick={() => enviar("Oi!")}>Dizer oi</button>
    </>
  );
}
```

Use `key={salaId}` na `<Sala>` para a conversa recomeçar vazia ao trocar de sala. A espera que dobra evita que mil telas batam na porta juntas quando o servidor volta. Mais em [reconexão do WebSocket](/conceitos/reconexao-do-websocket).

## Juntando com o cache

Muitas vezes, a mensagem não precisa trazer o dado. Ela só avisa **que algo mudou**, e o cache busca de novo:

```tsx Avisos.tsx
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export function Avisos() {
  const cliente = useQueryClient();

  useEffect(() => {
    const fonte = new EventSource("/api/avisos");
    fonte.onmessage = (evento) => {
      cliente.invalidateQueries({ queryKey: [evento.data] }); // "pedidos"
    };
    return () => fonte.close();
  }, [cliente]);

  return null;
}
```

> [!nao] Abrir a conexão no corpo do componente
>
> `new WebSocket(…)` fora do efeito abre uma conexão **a cada renderização**. Em um chat, são dezenas por minuto.

> [!atencao] Conectou duas vezes em desenvolvimento?
>
> É o [StrictMode](/conceitos/componentes-puros-e-strict-mode) ligando, desligando e ligando o efeito para testar a sua limpeza. Se a primeira conexão é fechada, está tudo certo. Se as duas ficam abertas, ele acabou de achar um vazamento.
