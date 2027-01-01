> [!definicao]
>
> **Prettier** é um **formatador**: ele lê o seu código e o escreve de novo, com espaços, quebras de linha e aspas sempre iguais. O comportamento não muda.

> [!analogia] A máquina de dobrar camisetas
>
> Cada pessoa da loja dobrava de um jeito, e a discussão sobre o jeito certo nunca acabava. Chegou a **máquina**: entra amassada, sai dobrada **sempre igual**. Ninguém ama o jeito dela. Mas a discussão acabou.

```animacao
maquina-de-dobrar-js
```

## Antes e depois

```js amassado.js
const pedido={cliente:"Léo",itens:[{sabor:'uva',bolas:2},{sabor:"coco",bolas:1}]}
function total(itens){return itens.reduce((t,i)=>{return t+i.bolas*8
},0)}
   console.log( total(pedido.itens) );
```

```text npx prettier amassado.js
const pedido = {
  cliente: "Léo",
  itens: [
    { sabor: "uva", bolas: 2 },
    { sabor: "coco", bolas: 1 },
  ],
};
function total(itens) {
  return itens.reduce((t, i) => {
    return t + i.bolas * 8;
  }, 0);
}
console.log(total(pedido.itens));
```

## Combinar o estilo

```json .prettierrc
{
  "semi": false,
  "singleQuote": true,
  "printWidth": 100
}
```

```text com essa configuração
const pedido = {
  cliente: 'Léo',
  itens: [
    { sabor: 'uva', bolas: 2 },
    { sabor: 'coco', bolas: 1 },
  ],
}
function total(itens) {
  return itens.reduce((t, i) => {
    return t + i.bolas * 8
  }, 0)
}
console.log(total(pedido.itens))
```

| Opção | Padrão |
| --- | --- |
| `printWidth`: largura que ele tenta respeitar | 80 |
| `semi`: ponto e vírgula | Sim |
| `singleQuote`: aspas simples | Não |
| `trailingComma`: vírgula no último item | `all` |
| `tabWidth` | 2 |

Escolha em cinco minutos e **não volte ao assunto**.

## Comandos

| Comando | Faz |
| --- | --- |
| `npx prettier . --write` | Formata tudo |
| `npx prettier . --check` | Só confere: para o servidor de integração |

No editor, instale a extensão e ligue **formatar ao salvar**. É aí que ele vale a pena.

## ESLint ou Prettier?

Os dois. O ESLint procura **defeitos**; o Prettier cuida da **aparência**. Não use regras de estilo no ESLint: os dois brigariam. Se alguma vier em um conjunto pronto, `eslint-config-prettier` as desliga.

> [!nao] E o Biome?
>
> É uma ferramenta só que faz os dois papéis, escrita em Rust e muito rápida. Cobre a maior parte das regras comuns. Em projeto novo, vale experimentar.

> [!atencao] O commit que muda tudo
>
> Formatar um projeto antigo altera **todas** as linhas, e o histórico passa a dizer que você escreveu tudo. Faça isso em um commit **só de formatação** e registre o código dele em `.git-blame-ignore-revs`.
