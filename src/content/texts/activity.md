## O problema

Com a renderização condicional, esconder é **destruir**. Ao trocar de aba, o formulário meio preenchido some, e a lista volta ao topo.

> [!definicao]
>
> O **`<Activity>`** esconde uma parte da tela **sem perder o estado** dela. Ao voltar, tudo está como você deixou. Chegou no React 19.2.

```animacao
activity-guarda-o-rascunho
```

```tsx
import { Activity, useState } from "react";

export function Painel() {
  const [aba, setAba] = useState<"dados" | "endereco">("dados");

  return (
    <>
      <button onClick={() => setAba("dados")}>Dados</button>
      <button onClick={() => setAba("endereco")}>Endereço</button>

      <Activity mode={aba === "dados" ? "visible" : "hidden"}>
        <FormularioDeDados />
      </Activity>
      <Activity mode={aba === "endereco" ? "visible" : "hidden"}>
        <FormularioDeEndereco />
      </Activity>
    </>
  );
}
```

## O que acontece quando está escondido

- **Estado e DOM:** são mantidos. O React aplica `display: none`.
- **Os efeitos são desligados.** A limpeza roda como se o componente tivesse saído, e tudo é ligado de novo quando ele volta.
- **Atualizações:** continuam, com prioridade menor que a do que está visível.

## Comparando

| | `{aberto && <Aba />}` | `display: none` | `<Activity>` |
| --- | --- | --- | --- |
| Mantém o estado | Não | Sim | Sim |
| Efeitos quando escondido | Desligados | **Continuam ligados** | Desligados |
| Memória | Libera | Ocupa | Ocupa |

Com o CSS puro, um temporizador da aba escondida seguiria rodando. O `Activity` evita isso.

> [!atencao] Vídeo escondido continua tocando
>
> O elemento segue no DOM, só não aparece. Um `<video>` não para sozinho. Pause-o na limpeza de um `useLayoutEffect`.

## Preparar antes de mostrar

Se algo começa escondido, o React já o renderiza em segundo plano, com prioridade baixa. Quando a pessoa abrir, a tela está pronta:

```tsx
<Activity mode="hidden">
  <Relatorio />
</Activity>
```

Isso adianta também o carregamento de código com `lazy` e de dados lidos com `use`. Buscas feitas dentro de um `useEffect` não são adiantadas, porque os efeitos ficam desligados.

> [!nao] Não use em tudo
>
> Cada parte escondida ocupa memória. Vale para abas, painéis e telas às quais a pessoa **provavelmente vai voltar**. Um modal que deve abrir sempre vazio fica melhor com a renderização condicional.
