> [!definicao]
>
> **Medir** é descobrir, com números, **onde o tempo está indo**, para corrigir o que faz diferença e deixar o resto em paz.

> [!analogia] O termômetro antes do remédio
>
> Ninguém toma antibiótico por causa de uma tosse qualquer. O médico mede a febre, pede um exame e **só então** receita. Depois, mede de novo para saber se funcionou. Espalhar `memo` pelo código sem medir é tomar remédio no escuro.

```animacao
termometro-react
```

## Primeiro, qual é a dor?

| A pessoa diz | O problema costuma ser | Onde olhar |
| --- | --- | --- |
| “Demora para abrir” | Muito JavaScript, imagens, API lenta | [Tamanho do bundle](/conceitos/tamanho-do-bundle-no-react), aba Rede |
| “Trava quando digito” | Renderização pesada | Profiler |
| “O clique não responde” | Uma tarefa longa ocupando o navegador | Aba Desempenho |
| “Fica pesado com o tempo” | Vazamento: timers e ouvintes sem [limpeza](/conceitos/cleanup-do-use-effect) | Aba Memória |

## O Profiler das DevTools

Instale a extensão **React Developer Tools**. No navegador, ela acrescenta a aba **Profiler**:

1. Clique em gravar.
2. Faça **uma** ação lenta, como digitar três letras.
3. Pare a gravação.

Cada barra do topo é um *commit*: uma vez em que a tela mudou. Embaixo, cada retângulo é um componente. **Quanto mais largo, mais demorou.** Cinza quer dizer que ele nem renderizou.

Nas configurações do Profiler, ligue **“Record why each component rendered while profiling”**. Ao clicar em um componente, você vê o motivo: mudou o estado, mudou tal prop ou foi o pai.

> [!sim] Procure a combinação
>
> Um componente **largo**, que renderiza **toda hora** e **sem precisar**. É ali que vale mexer. Um pequenino que renderiza cem vezes quase nunca importa.

## Medir por código

O componente `<Profiler>` chama uma função a cada atualização do que está dentro dele:

```tsx Medidor.tsx
import { Profiler, type ProfilerOnRenderCallback, type ReactNode } from "react";

const anotar: ProfilerOnRenderCallback = (id, fase, real, semMemo) => {
  console.log(`${id} (${fase}): ${real.toFixed(1)} ms de ${semMemo.toFixed(1)} ms`);
};

export function Medidor({ children }: { children: ReactNode }) {
  return (
    <Profiler id="Lista" onRender={anotar}>
      {children}
    </Profiler>
  );
}
```

- **`fase`** é `mount`, na primeira vez, ou `update`.
- **`real`** é quanto esta atualização demorou.
- **`semMemo`** estima quanto levaria se nada fosse reaproveitado. Se os dois números andam sempre iguais, a memorização não está ajudando.

Na versão comum de produção, ele fica desligado e não chama a função.

## Desenvolvimento mente

Rodando `npm run dev`, o React confere erros, repete renderizações por causa do [StrictMode](/conceitos/componentes-puros-e-strict-mode) e guarda informações para as ferramentas. Para um número honesto:

```bash
npm run build
npm run preview
```

E teste em um celular simples, ou na aba **Desempenho** com a CPU reduzida em 4 vezes. O seu computador de programador não representa ninguém.

## O que a pessoa sente

Os **Web Vitals** são as medidas do Google para a experiência:

| Medida | Pergunta | Bom |
| --- | --- | --- |
| LCP | Em quanto tempo o conteúdo principal apareceu? | Até 2,5 s |
| INP | Quanto a tela demora para responder a um clique? | Até 200 ms |
| CLS | O conteúdo pula enquanto carrega? | Até 0,1 |

O INP é o que mais depende do React. Se ele está ruim, algum clique dispara uma renderização longa.

> [!nao] Otimizar pela contagem de renderizações
>
> “Renderizou 12 vezes” não diz nada sozinho. Doze vezes 0,1 milissegundo ninguém percebe. Uma vez 400 milissegundos, todo mundo.

> [!atencao] Anote o antes
>
> Escreva o número **antes** de mexer: “digitar no filtro: 180 ms”. Sem ele, no fim do dia você terá um código mais complicado e a sensação de que “parece melhor”.
