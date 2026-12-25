## O que é?

> [!definicao]
>
> O **ciclo de vida** é o conjunto de fases pelas quais um componente passa, do momento em que entra na tela até sair dela.

```fluxo
Montagem: aparece na tela
Atualização: muda quantas vezes precisar
Desmontagem: sai da tela
```

## Em componentes de função

Não há um método para cada fase. Você descreve **o que ligar** e **como desligar** com o `useEffect`.

```tsx
import { useEffect, useState } from "react";

export function Relogio() {
  const [hora, setHora] = useState(() => new Date());

  useEffect(() => {
    // Montagem: liga
    const id = setInterval(() => setHora(new Date()), 1000);

    // Desmontagem: desliga
    return () => clearInterval(id);
  }, []);

  return <time>{hora.toLocaleTimeString("pt-BR")}</time>;
}
```

A lista de dependências define quando o efeito roda de novo:

| Dependências | Quando o efeito roda |
| --- | --- |
| Sem lista | Depois de toda renderização |
| `[]` | Na montagem |
| `[id]` | Na montagem e quando `id` mudar |

> [!atencao] A limpeza não roda só na desmontagem
>
> Quando uma dependência muda, o React **primeiro** executa a limpeza com os valores antigos e **depois** o efeito com os novos. Com `[id]` indo de 1 para 2, a ordem é: liga 1, desliga 1, liga 2.

## Pense em sincronizar, e não em fases

Traduzir cada método antigo para um `useEffect` costuma dar errado. A pergunta melhor é: **com o que este componente precisa ficar sincronizado?** Com uma conexão, um temporizador, o título da aba? Cada resposta vira um efeito.

Se a resposta for “com nada de fora”, você provavelmente não precisa de efeito.

## Em componentes de classe

Você vai encontrar estes métodos em código antigo.

### Montagem

1. `constructor`: prepara o estado inicial.
2. `render`: devolve o JSX.
3. `componentDidMount`: já está na tela. Lugar de iniciar requisições e assinaturas.

### Atualização

1. `shouldComponentUpdate`: devolve `false` para pular a renderização.
2. `render`: devolve o JSX novo.
3. `getSnapshotBeforeUpdate`: lê algo do DOM antes da mudança, como a rolagem. Raro.
4. `componentDidUpdate`: a tela já mudou.

### Desmontagem

`componentWillUnmount`: última chance de limpar temporizadores, assinaturas e requisições.

### Erros

`getDerivedStateFromError` troca a tela por outra. O `componentDidCatch` registra o erro.

---

Existe ainda o `getDerivedStateFromProps`, chamado antes de cada `render`. É raro, e quase sempre há uma solução mais simples.

> [!atencao] Nomes que você não deve mais usar
>
> `componentWillMount`, `componentWillReceiveProps` e `componentWillUpdate` são antigos e inseguros. Hoje só funcionam sem aviso com o prefixo `UNSAFE_`.
