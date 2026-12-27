> [!definicao]
>
> Um **error boundary** (“limite de erro”) é um componente que **segura os erros de renderização** do que está dentro dele e mostra uma **tela reserva** no lugar.

> [!analogia] O quadro de disjuntores
>
> Se a torradeira dá curto, cai o disjuntor **da cozinha**. A sala continua acesa. Uma casa com um disjuntor só ficaria toda no escuro por causa de uma torradeira. E, consertado o problema, você **religa** a chave.

```animacao
disjuntores-react
```

## Sem disjuntor

Quando um componente lança um erro ao renderizar e ninguém o segura, o React **remove a aplicação inteira** da página. É a famosa tela branca. A ideia é que mostrar nada é melhor do que mostrar algo errado, como um saldo trocado.

## Com a biblioteca pronta

O React só permite criar um error boundary com [uma classe](/conceitos/componentes-de-classe). A biblioteca `react-error-boundary` já traz essa classe, com botão de tentar de novo:

```bash
npm install react-error-boundary
```

```tsx Painel.tsx
import { ErrorBoundary, type FallbackProps } from "react-error-boundary";
import { Clima } from "./Clima";

function Reserva({ resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert">
      <p>Não conseguimos mostrar o clima.</p>
      <button onClick={resetErrorBoundary}>Tentar de novo</button>
    </div>
  );
}

export function Painel({ registrar }: { registrar: (erro: unknown) => void }) {
  return (
    <main>
      <h1>Bom dia!</h1>
      <ErrorBoundary FallbackComponent={Reserva} onError={registrar}>
        <Clima />
      </ErrorBoundary>
    </main>
  );
}
```

```tsx Clima.tsx
export const sensor: { graus: number | null } = { graus: null };

export function Clima() {
  if (sensor.graus === null) throw new Error("Sensor sem leitura");
  return <p>{sensor.graus} °C</p>;
}
```

O clima falhou, e o “Bom dia!” continua lá. O botão monta o `Clima` de novo: se o sensor voltou, a temperatura aparece.

- **`FallbackComponent`** é a tela reserva.
- **`onError`** avisa o seu serviço de monitoramento.
- **`resetKeys`** religa sozinho quando um valor muda, como `resetKeys={[usuarioId]}`.

## O que ele não pega

| Onde o erro aconteceu | Pega? |
| --- | --- |
| Na renderização de um componente de dentro | Sim |
| Em um efeito de um componente de dentro | Sim |
| Em uma Promise lida com `use` | Sim |
| Em uma função passada ao `startTransition` do `useTransition` | Sim |
| Em um `onClick` | **Não** |
| Em um `setTimeout` ou depois de um `await` comum | **Não** |
| No próprio error boundary | **Não**: sobe para o de cima |

Em um evento, a tela já está de pé. Use `try/catch` e mostre a mensagem. Se quiser mandar aquele erro para o limite mais próximo:

```tsx Exportar.tsx
import { useErrorBoundary } from "react-error-boundary";

export function Exportar({ gerar }: { gerar: () => Promise<void> }) {
  const { showBoundary } = useErrorBoundary();

  async function aoClicar() {
    try {
      await gerar();
    } catch (erro) {
      showBoundary(erro);
    }
  }

  return <button onClick={aoClicar}>Exportar</button>;
}
```

## Onde colocar

1. **Um em volta de tudo.** É a rede final: “Algo deu errado. Recarregue a página”.
2. **Um por rota.** O menu continua funcionando, e a pessoa vai para outra página.
3. **Um por área independente.** Gráfico, comentários, anúncio.

Ele combina com o `<Suspense>`: um cuida do **esperando**, e o outro, do **deu errado**.

> [!nao] Um em cada botão
>
> Disjuntor por lâmpada só complica. Pergunte: “se isto sumir, o resto ainda serve?”. Se sim, cabe um limite ali.

> [!atencao] Em desenvolvimento, o erro ainda grita
>
> O Vite pode cobrir a página com a tela de erro dele mesmo quando o limite funcionou. Feche-a e a reserva estará atrás. Para registrar **todos** os erros em um lugar só, o `createRoot` aceita `onCaughtError` e `onUncaughtError`.
