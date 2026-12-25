## O que é JSX?

> [!definicao]
>
> **JSX** é uma extensão da sintaxe do JavaScript que permite escrever a interface em um formato parecido com HTML. Antes de rodar, ele é transformado em JavaScript comum.

```tsx O que você escreve
const botao = <button className="principal">Salvar</button>;
```

```js O que vira, simplificado
import { jsx } from "react/jsx-runtime";

const botao = jsx("button", {
  className: "principal",
  children: "Salvar",
});
```

O resultado é um **elemento React**, um objeto que descreve o botão. Como essa conversão é automática, você não precisa escrever `import React from "react"` no topo dos arquivos.

## JavaScript dentro das chaves

Use `{ }` para inserir uma expressão:

```tsx
const usuario = { nome: "Ana", pontos: 1200 };

const titulo = (
  <h1>
    Olá, {usuario.nome}! Você tem {usuario.pontos.toLocaleString("pt-BR")} pontos.
  </h1>
);
```

Só entram **expressões**, que são trechos que resultam em um valor. Instruções como `if` e `for` não entram. Para elas, use o ternário, o `map` ou uma variável calculada antes do `return`.

## Diferenças em relação ao HTML

| No HTML | No JSX | Motivo |
| --- | --- | --- |
| `class` | `className` | `class` é palavra reservada do JavaScript |
| `for` | `htmlFor` | `for` também é reservada |
| `onclick="salvar()"` | `onClick={salvar}` | Recebe uma função, e não um texto |
| `style="color: red"` | `style={{ color: "red" }}` | Recebe um objeto |
| `<img>`, `<br>` | `<img />`, `<br />` | Toda tag precisa ser fechada |

```tsx
<label htmlFor="email" className="rotulo">
  E-mail
</label>
```

Uma prop sem valor equivale a `true`: `<input disabled />` é o mesmo que `<input disabled={true} />`.

## Um só elemento na raiz — fragments

O componente devolve um único elemento. Para devolver vários lado a lado sem criar uma `div` extra, use o **fragment**, escrito como `<>` e `</>`:

```tsx
function Pagina() {
  return (
    <>
      <Cabecalho />
      <Conteudo />
    </>
  );
}
```

## O que aparece e o que não aparece

`true`, `false`, `null` e `undefined` não mostram nada. O número **0 aparece**, e é daí que sai um dos erros mais comuns:

> [!nao] Mostra um 0 solto na tela
>
> `{itens.length && <Lista />}`

> [!sim] Compare de forma explícita
>
> `{itens.length > 0 && <Lista />}`

## Segurança

O React **escapa** os textos que você insere. Se alguém escrever `<script>` em um comentário, isso aparece como texto e não é executado.

> [!atencao] A exceção tem um nome assustador de propósito
>
> O `dangerouslySetInnerHTML` insere HTML sem essa proteção. Só use com conteúdo confiável ou limpo por uma biblioteca como a DOMPurify. O escape também não protege endereços: valide o `href` que vem do usuário.
