> [!definicao]
>
> O **TC39** é o comitê que cuida do padrão do JavaScript, chamado **ECMAScript**. Dele participam empresas de navegadores, universidades e outras. Uma novidade passa por **estágios** até virar parte da linguagem, e uma edição nova sai todo ano, em junho.

> [!analogia] O sabor novo no cardápio
>
> Um cliente sugere um sabor (**0**). A Bia acha que vale conversar (**1**). Ela escreve uma receita provisória (**2**). A receita fica pronta, e é hora dos testes de prova (**2.7**). As filiais começam a servir, e quem provar conta o que achou (**3**). Deu certo em duas filiais: entra no cardápio **impresso** (**4**). Em qualquer degrau, o sabor pode voltar para a cozinha.

```animacao
sabor-novo-no-cardapio-js
```

## Os estágios

| Estágio | Quer dizer | Dá para usar? |
| --- | --- | --- |
| 0 | Uma ideia | Não |
| 1 | O comitê concorda que o problema existe | Não |
| 2 | Há um rascunho, e ele ainda pode mudar bastante | Não |
| 2.7 | O texto está aprovado, faltam os testes oficiais | Só por curiosidade |
| 3 | Recomendada para os navegadores implementarem | Com tradutor e cuidado |
| 4 | Pronta, com duas implementações e testes | Sim, conferindo a compatibilidade |

O degrau 2.7 é recente: foi criado no fim de 2023, para separar "o texto está pronto" de "já pode implementar".

## Que edição tem o quê

Estes recursos já são estágio 4. Os que funcionam no Node.js 26, usado aqui:

```js tem.js
const tem = {
  'ES2025 métodos de Set': typeof new Set().union,
  'ES2025 métodos de iterador': typeof Iterator.prototype.map,
  'ES2025 Promise.try': typeof Promise.try,
  'ES2026 Array.fromAsync': typeof Array.fromAsync,
  'ES2026 Error.isError': typeof Error.isError,
  'ES2026 Iterator.concat': typeof Iterator.concat,
  'ES2026 Map getOrInsert': typeof Map.prototype.getOrInsert,
  'ES2026 Math.sumPrecise': typeof Math.sumPrecise,
  'ES2027 Temporal': typeof globalThis.Temporal,
  'ES2027 Iterator.zip': typeof Iterator.zip,
}

for (const [nome, tipo] of Object.entries(tem)) {
  console.log(tipo === 'undefined' ? 'falta' : 'tem  ', nome)
}
```

O resultado:

```text saída
tem   ES2025 métodos de Set
tem   ES2025 métodos de iterador
tem   ES2025 Promise.try
tem   ES2026 Array.fromAsync
tem   ES2026 Error.isError
tem   ES2026 Iterator.concat
tem   ES2026 Map getOrInsert
falta ES2026 Math.sumPrecise
tem   ES2027 Temporal
falta ES2027 Iterator.zip
```

Estar no padrão e estar no **seu** programa são coisas diferentes. O `using`, que fecha recursos sozinho, também é da edição de 2027 e já funciona nesta versão do Node.js.

## As mais faladas, em janeiro de 2027

Situação conferida em 1º de janeiro de 2027, na lista oficial do comitê. A última atualização dela era de 2 de dezembro de 2026.

| Proposta | Para quê | Estágio |
| --- | --- | --- |
| `import defer` | Carregar um módulo e só executá-lo no primeiro uso | 3 |
| `Promise` com dicionário | Esperar várias Promises e receber um objeto com nomes | 3 |
| Decorators | `@algo` em classes e métodos | 2.7 |
| ShadowRealm | Criar um mundo isolado | 2.7 |
| Operador de pipeline | Escrever passos em fila, da esquerda para a direita | 2 |
| AsyncContext | Um valor que acompanha a tarefa | 2 |
| Composites | Chaves compostas, comparadas pelo conteúdo | 2 |
| `Math.clamp` | Prender um número entre dois limites | 2 |
| Signals | Reatividade na linguagem | 1 |
| Pattern matching | Um `switch` que entende formatos | 1 |
| Anotações de tipo | Escrever tipos que o motor ignora | 1 |

## Nem toda proposta chega

Duas histórias mostram que o caminho também desce:

- **Record e Tuple**, os objetos e listas imutáveis escritos com `#{}` e `#[]`, chegaram ao estágio 2 em 2020 e foram **retirados** em 2025. Parte da ideia seguiu em Composites.
- **Decorators** chegaram ao estágio 3 em 2022 e **voltaram** ao 2.7 em maio de 2026.

Quem escreveu artigos em 2021 ensinando `#{}` como "o futuro do JavaScript" precisou apagá-los.

## Como acompanhar

**Antes de usar uma novidade**

```fluxo
Veja o estágio | no repositório tc39/proposals do GitHub
Veja quem já tem | na MDN ou no caniuse
Decida | usar direto, usar com polyfill ou esperar
```

Sintaxe nova, como a arroba, precisa de um **tradutor**. Função nova, como `Iterator.zip`, pode ser completada com um **polyfill**.

> [!atencao] Artigo sem data não serve
>
> Um texto que diz "já está no estágio 3" pode ter quatro anos. A tabela desta página também vai envelhecer. Confira sempre a lista oficial, e desconfie de "novidades" sem a data ao lado.
