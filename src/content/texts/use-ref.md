## O que é?

> [!definicao]
>
> O **`useRef`** guarda um valor que **sobrevive** às renderizações e que, ao mudar, **não renderiza** o componente.

Você já o viu alcançando um elemento do DOM. Ele também serve para guardar qualquer valor que a tela não mostra.

```tsx
const ref = useRef(valorInicial);

ref.current;        // lê
ref.current = novo; // muda, sem renderizar
```

## Variável, ref ou estado?

| | Sobrevive à renderização | Atualiza a tela |
| --- | --- | --- |
| Variável comum | Não | Não |
| `useRef` | Sim | Não |
| `useState` | Sim | Sim |

> [!sim] A pergunta que decide
>
> A tela precisa mudar quando esse valor muda? Se sim, é estado. Se não, é ref.

## Exemplo — cronômetro

O `id` do timer precisa ser lembrado para parar depois, mas ninguém o vê na tela:

```tsx
import { useEffect, useRef, useState } from "react";

export function Cronometro() {
  const [segundos, setSegundos] = useState(0);
  const timer = useRef<number | null>(null);

  function iniciar() {
    if (timer.current !== null) return; // já está rodando
    timer.current = window.setInterval(() => {
      setSegundos((atual) => atual + 1);
    }, 1000);
  }

  function parar() {
    if (timer.current === null) return;
    window.clearInterval(timer.current);
    timer.current = null;
  }

  useEffect(() => parar, []); // para ao sair da tela

  return (
    <>
      <p>{segundos}s</p>
      <button onClick={iniciar}>Iniciar</button>
      <button onClick={parar}>Parar</button>
    </>
  );
}
```

## Não use durante a renderização

> [!nao] Ref no JSX
>
> `<p>{contador.current}</p>` mostra o valor da última renderização. Mudar a ref não atualiza o texto, e ele fica parado.

Ler e escrever em `current` é para **eventos e efeitos**. A exceção é criar um valor caro uma única vez:

```tsx
const player = useRef<Player | null>(null);
if (player.current === null) player.current = new Player();
```

## Entregar comandos ao pai

O `useImperativeHandle` escolhe o que o pai enxerga pela ref. Em vez do elemento inteiro, só os métodos que você permitir:

```tsx
function CampoDeBusca({ ref }: { ref: Ref<{ focar: () => void }> }) {
  const campo = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    focar: () => campo.current?.focus(),
  }), []);

  return <input ref={campo} aria-label="Buscar" />;
}
```

É raro precisar. Se dá para resolver com uma prop, como `aberto`, prefira a prop.
