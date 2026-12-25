## O que é?

> [!definicao]
>
> O **`useDeferredValue`** devolve uma versão **atrasada** de um valor. A parte rápida da tela usa o valor atual, e a parte lenta usa o atrasado.

```tsx
const buscaAdiada = useDeferredValue(busca);
```

## Exemplo — busca que não engasga

```tsx
import { memo, useDeferredValue, useState } from "react";

const Resultados = memo(function Resultados({ busca }: { busca: string }) {
  // lista enorme, lenta para desenhar
});

export function Pesquisa() {
  const [busca, setBusca] = useState("");
  const buscaAdiada = useDeferredValue(busca);
  const desatualizado = busca !== buscaAdiada;

  return (
    <>
      <input
        aria-label="Buscar"
        value={busca}
        onChange={(evento) => setBusca(evento.target.value)}
      />
      <div style={{ opacity: desatualizado ? 0.6 : 1 }}>
        <Resultados busca={buscaAdiada} />
      </div>
    </>
  );
}
```

```fluxo
A pessoa digita: o campo muda na hora
Lista antiga: continua na tela
Segundo plano: a lista nova é preparada
Outra tecla?: descarta e recomeça
Pronto: a lista troca
```

> [!atencao] Sem memo, não funciona
>
> O React desenha a tela uma vez com o valor antigo e outra com o novo. Se `Resultados` não tem `memo`, ele é desenhado nas duas, e o campo trava do mesmo jeito. Com o React Compiler, isso é automático.

## Não é debounce

### Debounce

Espera um tempo fixo, como 300 ms, sem digitação. Serve para **diminuir pedidos** ao servidor.

### useDeferredValue

Não tem tempo fixo: em um aparelho rápido, o atraso nem aparece. Serve para **desenhos pesados**, e não reduz os pedidos.

---

## Ele ou useTransition?

- Você tem acesso ao `set`? Use `useTransition`.
- Só recebe o valor, por prop ou por outro hook? Use `useDeferredValue`.
