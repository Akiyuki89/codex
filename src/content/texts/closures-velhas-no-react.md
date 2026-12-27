> [!definicao]
>
> Uma **closure velha** (*stale closure*) é uma função que ainda usa os valores **da renderização em que nasceu**, quando a tela já tem outros.

> [!analogia] O mapa impresso
>
> Você imprime o mapa e sai de viagem. No meio do caminho, uma ponte é interditada. O mapa na sua mão não muda: ele mostra a cidade **como era na hora da impressão**. O GPS, ligado, mostra a de agora. Uma função guardada em um timer é um mapa impresso.

```animacao
mapa-impresso-react
```

## O defeito mais famoso do React

```tsx Cronometro.tsx
import { useEffect, useState } from "react";

export function Cronometro() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSegundos(segundos + 1); // este "segundos" é sempre 0
    }, 1000);
    return () => clearInterval(id);
  }, []); // imprimiu o mapa uma vez

  return <p>{segundos} s</p>;
}
```

A tela vai de `0 s` para `1 s` e para. O timer continua funcionando, só que calcula `0 + 1` todas as vezes.

## Por que acontece

Em JavaScript, uma função lembra das variáveis do lugar onde foi criada. Isso é uma **closure**. E cada renderização é uma chamada nova do componente, com variáveis novas:

| Renderização | `segundos` ali | O timer foi criado aqui? |
| --- | --- | --- |
| Primeira | 0 | Sim |
| Segunda | 1 | Não |

A função do timer nasceu na primeira. O `segundos` que ela conhece vale 0 e nunca vai mudar, porque é uma `const`.

## Conserto 1: calcule a partir do atual

```tsx CronometroCerto.tsx
import { useEffect, useState } from "react";

export function Cronometro() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSegundos((atual) => atual + 1); // o React informa o valor de agora
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return <p>{segundos} s</p>;
}
```

A função não lê mais `segundos`. Sem mapa impresso, sem mapa velho.

## Conserto 2: declare a dependência

Se o efeito precisa **recomeçar** com o valor novo, diga isso:

```tsx Sala.tsx
import { useEffect } from "react";

type Props = { sala: string; entrar: (sala: string) => () => void };

export function Sala({ sala, entrar }: Props) {
  useEffect(() => entrar(sala), [sala, entrar]); // novo mapa a cada sala
  return <h1>{sala}</h1>;
}
```

O lint aponta exatamente a dependência que falta. Quem o desliga costuma criar uma closure velha.

## Conserto 3: ler o mais recente sem recomeçar

Um timer que avisa o total do momento, sem reiniciar a cada mudança:

```tsx Lembrete.tsx
import { useEffect, useEffectEvent, useState } from "react";

export function Lembrete({ avisar }: { avisar: (texto: string) => void }) {
  const [itens, setItens] = useState(0);

  const lembrar = useEffectEvent(() => {
    avisar(`Você tem ${itens} itens no carrinho`); // sempre os de agora
  });

  useEffect(() => {
    const id = setInterval(() => lembrar(), 5000);
    return () => clearInterval(id);
  }, []);

  return <button onClick={() => setItens(itens + 1)}>Itens: {itens}</button>;
}
```

O [`useEffectEvent`](/conceitos/use-effect-event) é o GPS: a cada chamada, ele olha os valores atuais.

## Também acontece depois de um await

```tsx Enviar.tsx
import { useState } from "react";

export function Enviar({ enviar }: { enviar: (texto: string) => Promise<void> }) {
  const [texto, setTexto] = useState("");
  const [enviado, setEnviado] = useState("");

  async function aoClicar() {
    await enviar(texto);
    setEnviado(texto); // o texto da hora do clique
  }

  return (
    <>
      <input aria-label="Texto" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <button onClick={aoClicar}>Enviar</button>
      <p>Enviado: {enviado}</p>
    </>
  );
}
```

Se a pessoa continua digitando durante o envio, `texto` ainda é o do clique. Aqui, isso é **o certo**: a confirmação mostra o que foi enviado. A closure só é um defeito quando você queria o valor de agora.

> [!nao] Uma ref para tudo
>
> Copiar cada estado para uma [ref](/conceitos/use-ref) “para ter sempre o atual” funciona e esconde de onde vêm os dados. Tente os três consertos antes.

> [!atencao] A pergunta que acha o defeito
>
> Diante de um valor estranho, pergunte: “**em qual renderização** esta função foi criada?”. Se a resposta for “na primeira”, você achou o mapa impresso.
