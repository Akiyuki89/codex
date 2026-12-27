> [!definicao]
>
> Os **Core Web Vitals** (“sinais vitais da web”) são três medidas que o Google definiu para responder: a página **aparece** rápido? **Responde** rápido? Fica **parada** no lugar?

> [!analogia] O check-up
>
> O médico não diz só “você está bem”. Ele mede pressão, glicose e batimentos. Cada exame tem uma faixa boa e um tratamento **próprio**. Remédio para pressão não baixa a glicose. Aqui também: primeiro descubra qual das três notas está ruim.

```animacao
check-up-nextjs
```

## Os três exames

| Medida | Pergunta | Bom | Ruim |
| --- | --- | --- | --- |
| **LCP** (*Largest Contentful Paint*) | Quando o maior conteúdo apareceu? | até 2,5 s | acima de 4 s |
| **INP** (*Interaction to Next Paint*) | Quanto a tela demorou a reagir ao toque? | até 200 ms | acima de 500 ms |
| **CLS** (*Cumulative Layout Shift*) | Quanto as coisas pularam de lugar? | até 0,1 | acima de 0,25 |

A nota oficial olha as visitas reais e exige que **75%** delas fiquem na faixa boa. As metas são as publicadas em web.dev.

## LCP alto: o conteúdo demora

O maior conteúdo costuma ser a foto do topo ou o título.

- **Entregue uma [casca](/conceitos/partial-prerendering) com conteúdo**, e não um “carregando” no lugar do título.
- **Adiante a foto do topo**, e só ela:

```tsx app/page.tsx
import Image from "next/image";

export default function Page() {
  return (
    <main>
      <Image src="/salao.jpg" alt="Salão do restaurante" width={1200} height={600} preload />
      <h1>Restaurante</h1>
    </main>
  );
}
```

- **Não anime a entrada do título** com opacidade zero esperando JavaScript.

## INP alto: a tela trava ao tocar

O navegador tem uma fila só para o seu JavaScript e para os toques. Código demorado segura a fila.

- **Mande menos JavaScript**: veja o [next analyze](/conceitos/analise-dos-pacotes).
- **Adie scripts de terceiros** com o [next/script](/conceitos/next-script).
- **Marque o trabalho pesado como não urgente**: a tecla aparece logo, e a lista filtra em seguida, com [`useTransition`](/conceitos/use-transition).

## CLS alto: a tela pula

Você vai tocar em “Cancelar”, um banner aparece, e o dedo acerta “Comprar”. É isso que o CLS mede.

- **Imagem com tamanho.** O [next/image](/conceitos/next-image) exige `width` e `height`, e o espaço fica reservado.
- **Fonte pelo [next/font](/conceitos/next-font)**, que ajusta a letra provisória para ocupar o mesmo espaço.
- **Esqueleto do tamanho certo.** Um `fallback` de uma linha trocado por uma tabela de 400 pixels empurra tudo:

```tsx components/tabela-vazia.tsx
export function TabelaVazia() {
  return <div style={{ minHeight: 400 }}>Carregando pedidos…</div>;
}
```

## Onde medir

| Ferramenta | Mede | Serve para |
| --- | --- | --- |
| Lighthouse, nas DevTools do Chrome | Uma visita simulada | Achar problemas agora |
| PageSpeed Insights | A simulação e as visitas reais do Chrome | Ver a nota oficial |
| [useReportWebVitals](/conceitos/use-report-web-vitals) | As **suas** visitas | Saber qual página piorou |

## Erro comum: medir em desenvolvimento

O `next dev` compila na hora, manda código sem comprimir e não faz prefetch. A nota sai péssima e não diz nada. Meça com `npm run build` e `npm start`, em janela anônima, porque extensões também atrasam.

> [!atencao] 100 no Lighthouse não garante a nota
>
> O Lighthouse não toca na página, então não mede o INP de verdade. E o seu computador é mais rápido que o celular de muita gente. Use a simulação para achar o defeito e as visitas reais para saber se ele acabou.
