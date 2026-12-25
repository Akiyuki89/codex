## Três palavras parecidas

> [!definicao]
>
> O **componente** é a receita. O **elemento** é o pedido. A **instância** é o prato na mesa.

| | O que é | Quem cria |
| --- | --- | --- |
| Componente | A função (ou classe) que descreve uma parte da tela | Você |
| Elemento | Um objeto leve que diz “quero este componente, com estas props” | O JSX |
| Instância | O componente em uso naquela posição da tela, com o seu estado | O React |

## Componente

```tsx
function Saudacao({ nome }: { nome: string }) {
  return <p>Olá, {nome}!</p>;
}
```

`Saudacao` é só uma função. Escrevê-la não coloca nada na tela.

## Elemento

```tsx
const elemento = <Saudacao nome="Ana" />;

console.log(typeof elemento); // object
console.log(elemento.type === Saudacao); // true
console.log(elemento.props); // { nome: "Ana" }
```

Criar um elemento **não executa** o componente. A função `Saudacao` só roda quando o React decide renderizar. Um elemento também pode descrever uma tag comum: em `<p>Olá</p>`, o `type` é o texto `"p"`.

Elementos são imutáveis. Para mudar a tela, você entrega elementos novos ao React.

## Instância

Aqui, o mesmo componente aparece duas vezes. São duas instâncias, cada uma com o próprio estado:

```tsx
import { useState } from "react";
import { createRoot } from "react-dom/client";

function Contador() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}

createRoot(document.getElementById("root")!).render(
  <>
    <Contador />
    <Contador />
  </>,
);
```

Clicar no primeiro botão não muda o segundo.

Em componentes de classe, a instância é um objeto de verdade, acessível por `this`. Em componentes de função, esse objeto não existe para você: o React guarda o estado internamente, ligado à **posição** do componente na árvore.

> [!atencao] ReactDOM.render não existe mais
>
> Exemplos antigos usam `ReactDOM.render(...)`. Essa função foi **removida no React 19**. O substituto é o `createRoot`, que vem de `react-dom/client`.

## Por que isso importa

Saber a diferença explica dois erros clássicos:

- **Chamar como função:** escrever `Saudacao()`, em vez de usar `<Saudacao />`. O React não cria uma instância para ela, e os hooks de dentro passam a pertencer ao componente que chamou.
- **Estado que some.** O estado vive na instância. Quando o React troca a instância, por mudança de tipo, de posição ou de `key`, o estado recomeça.
