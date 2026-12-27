> [!definicao]
>
> **Batching** é o React **juntar várias mudanças de estado** e renderizar **uma vez só**. Cada chamada do `set` entra em uma **fila**, processada quando o seu código termina.

> [!analogia] O elevador
>
> Quatro pessoas entram, e cada uma aperta um andar. O elevador não sai correndo no primeiro botão. Ele espera todos apertarem, fecha a porta e faz **uma viagem**.

```animacao
elevador-react
```

## Uma viagem para três botões

```tsx Cadastro.tsx
import { useState } from "react";

export function Cadastro({ aoRenderizar }: { aoRenderizar: () => void }) {
  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState(0);
  const [salvo, setSalvo] = useState(false);
  aoRenderizar(); // só para contar as renderizações

  function preencher() {
    setNome("Ana");
    setIdade(30);
    setSalvo(true);
  }

  return (
    <button onClick={preencher}>
      {nome} {idade} {salvo ? "salvo" : "não salvo"}
    </button>
  );
}
```

O clique muda três estados e causa **uma** renderização. Além de rápido, é seguro: a tela nunca aparece pela metade, com o nome novo e a idade velha.

## A fila por dentro

O `set` aceita duas coisas:

- **um valor:** “troque por este”;
- **uma função:** “pegue o que houver e calcule o próximo”.

```tsx Fila.tsx
import { useState } from "react";

export function Fila() {
  const [n, setN] = useState(0);

  return (
    <>
      <p>n = {n}</p>
      <button onClick={() => { setN(n + 1); setN(n + 1); setN(n + 1); }}>
        Três valores
      </button>
      <button onClick={() => { setN((x) => x + 1); setN((x) => x + 1); setN((x) => x + 1); }}>
        Três funções
      </button>
      <button onClick={() => { setN(n + 5); setN((x) => x + 1); }}>
        Misturado
      </button>
      <button onClick={() => { setN((x) => x + 1); setN(42); }}>
        Valor no fim
      </button>
    </>
  );
}
```

Começando sempre do zero:

| Botão | A fila | Resultado |
| --- | --- | --- |
| Três valores | troque por 1, troque por 1, troque por 1 | `n = 1` |
| Três funções | 0 + 1, 1 + 1, 2 + 1 | `n = 3` |
| Misturado | troque por 5, 5 + 1 | `n = 6` |
| Valor no fim | 0 + 1, troque por 42 | `n = 42` |

No primeiro botão, o `n` vale 0 nas três linhas. Durante aquele clique, ele é uma **foto**: não muda até a próxima renderização. Você escreveu “troque por 1” três vezes.

> [!sim] Função quando depende do anterior
>
> Contadores, listas, liga e desliga: `setAberto((a) => !a)`.

> [!nao] Ler o estado logo depois do set
>
> `setNome("Ana"); enviar(nome)` envia o nome **antigo**. Guarde o valor novo em uma constante e use-a nos dois lugares.

## Depois de um await

Desde o React 18, o agrupamento vale em qualquer lugar: evento, `setTimeout`, Promise. O `await` só divide o código em dois momentos:

```tsx Salvar.tsx
import { useState } from "react";

export function Salvar({ gravar }: { gravar: () => Promise<void> }) {
  const [texto, setTexto] = useState("Salvar");
  const [vezes, setVezes] = useState(0);

  async function aoClicar() {
    setTexto("Salvando…"); // primeira viagem
    await gravar();
    setTexto("Salvo"); // segunda viagem,
    setVezes((v) => v + 1); // com estas duas juntas
  }

  return <button onClick={aoClicar}>{texto} ({vezes})</button>;
}
```

## flushSync: a tela agora

Às vezes você precisa do HTML atualizado na linha seguinte, para rolar até uma mensagem que acabou de entrar:

```tsx Chat.tsx
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

export function Chat() {
  const [mensagens, setMensagens] = useState(["Oi!"]);
  const lista = useRef<HTMLUListElement>(null);

  function enviar() {
    flushSync(() => setMensagens((m) => [...m, `Mensagem ${m.length + 1}`]));
    lista.current?.lastElementChild?.scrollIntoView(); // já existe
  }

  return (
    <>
      <ul ref={lista}>{mensagens.map((m) => <li key={m}>{m}</li>)}</ul>
      <button onClick={enviar}>Enviar</button>
    </>
  );
}
```

É o botão de “fechar a porta já” do elevador. Use só para rolar, focar ou medir.

> [!atencao] A fila roda duas vezes no StrictMode
>
> Em desenvolvimento, o React chama cada função da fila uma vez a mais, para conferir se ela é [pura](/conceitos/componentes-puros-e-strict-mode). Se um `push` lá dentro inclui o item em dobro, o aviso é esse.
