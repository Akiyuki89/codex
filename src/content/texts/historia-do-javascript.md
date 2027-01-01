> [!definicao]
>
> **ECMAScript** é o documento que define as regras do JavaScript. Todo ano ele ganha uma edição nova: ES2024, ES2025, ES2026. Quem decide o que entra é um comitê chamado **TC39**, formado por empresas de navegadores, outras companhias e convidados.

> [!analogia] O caderno de receitas da família
>
> A receita do sorvete da Bia está em um **caderno**. Cada sorveteria da rede tem a sua cozinha, mas todas seguem o mesmo caderno. Uma vez por ano a família se reúne, prova as novidades e escreve as aprovadas nas páginas seguintes. **Ninguém arranca página velha**, porque há cliente que só toma o sabor de 1995.

```animacao
caderno-de-receitas-js
```

## A linha do tempo

| Ano | O que aconteceu |
| --- | --- |
| 1995 | Brendan Eich cria a linguagem em dez dias, no Netscape |
| 1997 | Sai a primeira edição do ECMAScript, para todos os navegadores seguirem a mesma regra |
| 2009 | ES5: modo estrito, JSON e métodos de lista. Nasce o Node.js |
| 2015 | ES6, ou ES2015: `let`, `const`, classes, módulos, Promises e arrow functions |
| 2016 em diante | Uma edição por ano, com poucas novidades cada |

## ES6, ES2015 e os apelidos

São dois nomes para **a mesma edição**. Até ali se contava pela ordem (ES3, ES5, ES6). Como passou a sair uma por ano, o nome virou o ano. Quando alguém diz "JavaScript moderno", quase sempre quer dizer "do ES6 para cá".

## Como uma ideia entra na linguagem

Cada proposta sobe uma escada. Só quem chega ao último degrau entra no caderno.

**Os estágios do TC39**

```fluxo
Estágio 0: ideia | Alguém sugere
Estágio 1: problema | O comitê aceita estudar
Estágio 2: rascunho | A forma começa a ser escrita
Estágio 2.7: texto pronto | Falta testar
Estágio 3: navegadores criam | O desenho parou de mudar
Estágio 4: aprovada | Entra na próxima edição
```

Regra prática: **use sem medo o estágio 4**. No estágio 3, confira se o seu navegador já tem. Antes disso, é experiência.

## Novo e velho lado a lado

As duas funções fazem a mesma coisa. A primeira é de 1995; a segunda usa o que chegou em 2015:

```js antes-e-depois.js
var saudar1995 = function (nome) {
  return 'Oi, ' + nome + '! Um sorvete?'
}

const saudar2015 = (nome) => `Oi, ${nome}! Um sorvete?`

console.log(saudar1995('Léo'))
console.log(saudar2015('Léo'))
```

O resultado:

```text saída
Oi, Léo! Um sorvete?
Oi, Léo! Um sorvete?
```

As duas funcionam hoje. Essa é a promessa da web: uma página de 1998 ainda abre.

## Descobrir se um recurso existe

Não pergunte "qual é a versão?". Pergunte "isto existe aqui?":

```js existe.js
console.log('Object.groupBy (ES2024):', typeof Object.groupBy)
console.log('Promise.try (ES2025):', typeof Promise.try)
console.log('Recurso inventado:', typeof Object.sorvete)
```

O resultado:

```text saída
Object.groupBy (ES2024): function
Promise.try (ES2025): function
Recurso inventado: undefined
```

> [!nao] Por que os defeitos antigos não são consertados
>
> `typeof null` responde `"object"` desde 1995. É um erro conhecido, mas consertá-lo quebraria páginas que contam com ele. O comitê prefere criar um caminho novo a mudar o velho.

> [!atencao] Cuidado com tutorial antigo
>
> Se o exemplo usa `var` em tudo e monta texto só com `+`, ele é de antes de 2015. Funciona, mas há um jeito mais claro hoje.
