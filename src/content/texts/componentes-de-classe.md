## O que são?

> [!definicao]
>
> **Componentes de classe** são a forma antiga de criar componentes com estado: uma classe que estende `Component` e tem um método `render`.

Eles continuam funcionando, mas a documentação do React **não os recomenda em código novo**. Vale conhecê-los para dar manutenção em projetos antigos.

## Um exemplo comentado

```tsx
import { Component } from "react";

interface Estado {
  contador: number;
}

export class Contador extends Component<object, Estado> {
  state: Estado = { contador: 0 };

  componentDidMount() {
    console.log("Montou: já está na tela");
  }

  componentDidUpdate(_props: object, anterior: Estado) {
    if (anterior.contador !== this.state.contador) {
      console.log("Atualizou");
    }
  }

  componentWillUnmount() {
    console.log("Vai sair da tela");
  }

  incrementar = () => {
    this.setState((atual) => ({ contador: atual.contador + 1 }));
  };

  render() {
    return (
      <div>
        <p>Contador: {this.state.contador}</p>
        <button onClick={this.incrementar}>Incrementar</button>
      </div>
    );
  }
}
```

- **`state`** guarda o estado inicial. Em código mais antigo, ele aparece dentro do `constructor`.
- **`render`** é o único método obrigatório. Devolve o JSX.
- **`setState`** mescla o que você passa com o estado atual e agenda uma nova renderização.
- **Os métodos `component...`** são chamados pelo React em momentos do ciclo de vida.

> [!atencao] O this se perde fácil
>
> O `incrementar` é uma função de seta de propósito. Se fosse um método comum passado em `onClick={this.incrementar}`, o `this` chegaria como `undefined`, e o clique daria erro.

## O mesmo componente em função

| Classe | Função |
| --- | --- |
| `this.state` e `this.setState` | `useState` |
| `componentDidMount` | `useEffect(..., [])` |
| `componentDidUpdate` | `useEffect(..., [valor])` |
| `componentWillUnmount` | A função devolvida pelo `useEffect` |
| `this.props.nome` | `{ nome }` no parâmetro |

## Onde a classe ainda é necessária — Error Boundary

Um **Error Boundary** captura erros de renderização dos componentes de dentro e mostra outra tela no lugar. O React ainda não tem um hook para isso.

```tsx
import { Component, type ReactNode } from "react";

interface Props {
  reserva: ReactNode;
  children: ReactNode;
}

export class LimiteDeErro extends Component<Props, { falhou: boolean }> {
  state = { falhou: false };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  componentDidCatch(erro: unknown) {
    console.error("Erro capturado:", erro);
  }

  render() {
    return this.state.falhou ? this.props.reserva : this.props.children;
  }
}
```

```tsx
<LimiteDeErro reserva={<p>Não foi possível mostrar o gráfico.</p>}>
  <Grafico />
</LimiteDeErro>
```

Ele **não** captura erros dentro de eventos, como um `onClick`, nem em código assíncrono comum. Nesses casos, use `try/catch`. Muitos projetos preferem a biblioteca `react-error-boundary`, que já traz essa classe pronta.

> [!sim] Preciso reescrever minhas classes?
>
> Não. Classes e funções convivem na mesma aplicação. Converta quando for mexer no componente por outro motivo.
