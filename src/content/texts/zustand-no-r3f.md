> [!definicao]
>
> O **[Zustand](/conceitos/zustand)** é uma biblioteca pequena de estado global para React. Em uma página com 3D, ele resolve um problema de todo dia: o botão está no HTML, a malha está dentro do `<Canvas>`, e os dois precisam saber **a mesma coisa**. A loja fica do lado de fora, e qualquer um lê.

> [!analogia] O quadro de avisos do condomínio
>
> O síndico prende um papel: "piscina fechada na quinta". Ele não bate de porta em porta. Quem usa a piscina olha **aquele aviso**, e quem não usa nem para. Se mudou o horário da portaria, o nadador não precisa saber.

```animacao
quadro-de-avisos-threejs
```

## A loja

```js loja.js
import { create } from "zustand";

export const useLoja = create((mudar) => ({
  cor: "tomato",
  girando: true,
  visitas: 0,
  escolherCor: (cor) => mudar({ cor }),
  alternarGiro: () => mudar((antes) => ({ girando: !antes.girando })),
  contarVisita: () => mudar((antes) => ({ visitas: antes.visitas + 1 })),
}));
```

Dados e as funções que mudam os dados, juntos. Nada aqui fala de malha ou de câmera, e por isso dá para testar sem abrir o navegador.

## A página e a cena

```tsx App.jsx
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useLoja } from "./loja.js";

function Painel() {
  console.log("painel rodou");
  const escolherCor = useLoja((loja) => loja.escolherCor);
  const alternarGiro = useLoja((loja) => loja.alternarGiro);
  return (
    <div style={{ position: "absolute", zIndex: 1, padding: 16, display: "flex", gap: 8 }}>
      <button onClick={() => escolherCor("gold")}>Dourado</button>
      <button onClick={() => escolherCor("seagreen")}>Verde</button>
      <button onClick={alternarGiro}>Girar ou parar</button>
    </div>
  );
}

function Produto() {
  const cor = useLoja((loja) => loja.cor);
  console.log("produto rodou com a cor", cor);
  const malha = useRef();

  useFrame((_, delta) => {
    if (useLoja.getState().girando) malha.current.rotation.y += delta;
  });

  return (
    <mesh ref={malha}>
      <torusKnotGeometry args={[0.8, 0.28, 128, 24]} />
      <meshStandardMaterial color={cor} roughness={0.3} />
    </mesh>
  );
}

export default function App() {
  return (
    <div style={{ height: "100vh" }}>
      <Painel />
      <Canvas camera={{ position: [0, 1, 4], fov: 45 }}>
        <color attach="background" args={["#1a1d29"]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 4]} intensity={3} />
        <Produto />
      </Canvas>
    </div>
  );
}
```

Agora um teste: clicar em **Dourado**, e depois em **Girar ou parar**. Estas são as mensagens que saem **depois** da montagem:

```text console
produto rodou com a cor gold
(agora o giro)
```

O painel não rodou de novo, porque ele só lê as funções, e elas nunca mudam. O produto rodou uma vez, pela cor. No clique do giro, **ninguém** rodou: o `useFrame` leu o valor novo no quadro seguinte, por conta própria.

## Duas formas de ler

| Forma | O React roda de novo? | Quando usar |
| --- | --- | --- |
| `useLoja((l) => l.cor)` | Sim, quando `cor` muda | O valor aparece no JSX |
| `useLoja.getState().girando` | Não | Dentro do `useFrame` e de eventos |

A primeira é uma **assinatura**; a segunda, uma espiada.

## O que é estado, e o que não é

```ramos
Onde guardar este valor?
Muda com um clique, e o HTML também mostra -> loja
Muda com um clique, e só esta malha usa -> useState
Muda a cada quadro (posição, rotação) -> ref
Vem do servidor (preço, lista) -> biblioteca de dados, e não a loja
```

Pôr a posição do personagem na loja a cada quadro avisa todos os que assinam, sessenta vezes por segundo. Guarde nela só o que tem **significado**: a fase, os pontos, a peça escolhida.

Para um placar que muda rápido, uma saída é gravar dez vezes por segundo, e não sessenta. O olho não percebe.

## Por que não usar Context

O [Context](/conceitos/estado-local-e-contexto) do React atravessa o `<Canvas>` na versão atual do React Three Fiber, e funciona. A diferença está em quem é avisado. No Context, todos os que leem rodam de novo a cada mudança, mesmo de um campo que não usam. Com a loja, cada um escolhe o seu pedaço.

> [!nao] O componente roda sem parar, com "Maximum update depth exceeded"
>
> O seletor devolve um objeto novo a cada leitura, como em `useLoja((l) => ({ a: l.a, b: l.b }))`. Leia um campo por linha, ou embrulhe a função com o `useShallow`, que vem em `zustand/react/shallow`.

> [!atencao] A mesma loja fora do React
>
> `useLoja.getState()` e `useLoja.subscribe()` funcionam em qualquer arquivo. Serve para o teclado, para o som e para o código que conversa com o servidor.
