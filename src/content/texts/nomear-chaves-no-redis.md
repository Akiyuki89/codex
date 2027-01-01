> [!definicao]
>
> No Redis não há pastas nem tabelas. Há **só nomes**, todos no mesmo lugar. A organização vem de **como você escreve** cada um. O costume é separar os níveis com **dois-pontos**: `cliente:7:carrinho`.

> [!analogia] Etiquetas que se explicam
>
> Um pote com a etiqueta "**coisa 2**" não ajuda ninguém. "**molho:tomate:sexta**" diz tudo, e quem procura molhos acha todos juntos. O Redis não entende a etiqueta; **as pessoas** entendem. E, se dois cozinheiros escrevem "molho" em potes diferentes, um joga fora o do outro.

```animacao
etiquetas-do-pote-redis
```

## A receita

```text modelo
sistema:coisa:identificador:detalhe
```

| Nome | Lê-se |
| --- | --- |
| `pizzaria:cliente:7` | O cliente 7 |
| `pizzaria:cliente:7:carrinho` | O carrinho do cliente 7 |
| `pizzaria:vendas:2027-01-01` | As vendas desse dia |
| `pizzaria:limite:login:203.0.113.9` | Tentativas de entrar vindas desse endereço |

Datas no formato **ano-mês-dia** ficam em ordem sozinhas quando alguém as lista.

## Por que os dois-pontos

É só costume: o Redis trata `:` como qualquer letra. Mas as ferramentas contam com ele. O Redis Insight mostra as chaves como pastas, e você filtra por pedaço:

```text conversa
> MSET pizzaria:cliente:7 Rosa pizzaria:cliente:8 Ivo pizzaria:mesa:4 atum
OK
> SCAN 0 MATCH pizzaria:cliente:* COUNT 100
1) "0"
2) 1) "pizzaria:cliente:8"
   2) "pizzaria:cliente:7"
```

## Tamanho importa um pouco

O nome também ocupa memória, em **cada** chave:

```text conversa
> SET p:c:7 x
OK
> SET pizzaria-do-beto:cadastro-de-clientes:identificador:7 x
OK
> MEMORY USAGE p:c:7
(integer) 32
> MEMORY USAGE pizzaria-do-beto:cadastro-de-clientes:identificador:7
(integer) 77
```

Com mil chaves, tanto faz. Com cem milhões, são gigabytes. Um bom meio-termo: palavras curtas e inteiras, como `cli` ou `cliente`, sem frases.

## Um lugar só no código

O erro mais chato de achar é um programa gravar em `cliente:7` e outro ler de `clientes:7`. Os dois "funcionam", e o dado não aparece. Centralize:

```js chaves.js
const raiz = 'pizzaria'

export const chave = {
  cliente: (id) => `${raiz}:cliente:${id}`,
  carrinho: (id) => `${raiz}:cliente:${id}:carrinho`,
  vendas: (dia) => `${raiz}:vendas:${dia.toISOString().slice(0, 10)}`,
}

console.log(chave.cliente(7))
console.log(chave.carrinho(7))
console.log(chave.vendas(new Date('2027-01-01T12:00:00Z')))
```

O resultado:

```text saída
pizzaria:cliente:7
pizzaria:cliente:7:carrinho
pizzaria:vendas:2027-01-01
```

## Mudou o formato? Mude o nome

Quando o conteúdo de um cache muda de forma, coloque um **número de versão**: `v2:cardapio:hoje`. O programa novo lê o nome novo, o antigo continua com o velho, e o velho vence sozinho.

## Evite

| Evite | Por quê |
| --- | --- |
| Espaços e acentos | Exigem aspas e confundem no terminal |
| O texto inteiro de uma busca como nome | Nomes enormes; use um resumo (*hash*) dele |
| E-mail, CPF ou token no nome | Nomes aparecem em logs e ferramentas de monitoramento |
| Dados do usuário sem conferir | Ele poderia escolher o nome de outra chave |

> [!atencao] Chaves dão certo sentido no cluster
>
> Um trecho entre `{` e `}`, como em `{cliente:7}:carrinho`, faz o Redis Cluster guardar no mesmo nó tudo que tiver o mesmo trecho. Só use as chaves se é isso que você quer.
