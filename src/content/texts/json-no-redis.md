> [!definicao]
>
> **JSON** é um formato de texto para descrever coisas dentro de coisas: um pedido, com cliente, com lista de itens, cada um com preço. O tipo **JSON** do Redis guarda isso **como estrutura**, e deixa você ler ou mudar **um pedaço** pelo caminho.

> [!analogia] A comanda com divisórias
>
> Uma comanda grande tem partes: cliente, itens, observações. Se ela fosse um **texto corrido**, mudar o segundo item exigiria reescrever a folha. A comanda do Beto é uma **pasta com divisórias**: "abra em *itens*, no segundo, e troque o tamanho". O resto nem é tocado.

```animacao
pasta-com-divisorias-redis
```

## Guardar e ler por partes

```text conversa
> JSON.SET pedido:1 $ '{"cliente":"Rosa","pago":false,"itens":[{"sabor":"calabresa","qtd":1,"preco":42},{"sabor":"atum","qtd":2,"preco":48}]}'
OK
> JSON.GET pedido:1 $.cliente
"[\"Rosa\"]"
> JSON.GET pedido:1 $.itens[1].sabor
"[\"atum\"]"
> JSON.GET pedido:1 $.itens[*].sabor
"[\"calabresa\",\"atum\"]"
> JSON.GET pedido:1 $..preco
"[42,48]"
```

O `$` é a **raiz**, o documento inteiro. A resposta é sempre uma **lista**, porque um caminho pode achar vários lugares. As barras em `\"` são só o jeito de o terminal mostrar aspas dentro de aspas; o dado não tem barra nenhuma.

| Caminho | Aponta para |
| --- | --- |
| `$` | Tudo |
| `$.cliente` | O campo cliente |
| `$.itens[0]` | O primeiro item |
| `$.itens[*].sabor` | O sabor de todos os itens |
| `$..preco` | Todo campo preço, em qualquer profundidade |
| `$.itens[?(@.qtd>1)]` | Os itens com quantidade maior que 1 |

## Mudar um pedaço

```text conversa
> JSON.SET pedido:1 $.cliente '"Dona Rosa"'
OK
> JSON.NUMINCRBY pedido:1 $.itens[0].qtd 1
"[2]"
> JSON.TOGGLE pedido:1 $.pago
1) (integer) 1
> JSON.ARRAPPEND pedido:1 $.itens '{"sabor":"milho","qtd":1,"preco":38}'
1) (integer) 3
> JSON.ARRLEN pedido:1 $.itens
1) (integer) 3
> JSON.DEL pedido:1 $.itens[1]
(integer) 1
> JSON.GET pedido:1
"{\"cliente\":\"Dona Rosa\",\"pago\":true,\"itens\":[{\"sabor\":\"calabresa\",\"qtd\":2,\"preco\":42},{\"sabor\":\"milho\",\"qtd\":1,\"preco\":38}]}"
```

Olhe as aspas em `'"Dona Rosa"'`: as de fora são do terminal, as de dentro são do JSON. Um texto JSON **precisa** das aspas dele.

## Filtrar dentro do documento

```text conversa
> JSON.GET pedido:1 '$.itens[?(@.preco>45)].sabor'
"[\"atum\"]"
> JSON.GET pedido:1 INDENT "  " NEWLINE "\n" SPACE " " '$.itens[0]'
"[\n  {\n    \"sabor\": \"calabresa\",\n    \"qtd\": 1,\n    \"preco\": 42\n  }\n]"
```

A segunda usa as opções de enfeite, para ler melhor em um programa.

## Vários pedidos de uma vez

```text conversa
> JSON.MSET pedido:1 $ '{"total":42}' pedido:2 $ '{"total":96}'
OK
> JSON.MGET pedido:1 pedido:2 $.total
1) "[42]"
2) "[96]"
> JSON.MERGE pedido:1 $ '{"total":45,"cupom":"PIZZA10"}'
OK
> JSON.GET pedido:1
"{\"total\":45,\"cupom\":\"PIZZA10\"}"
> JSON.TYPE pedido:1 $.total
1) "integer"
```

`JSON.MERGE` **junta**: troca o que existe e acrescenta o que falta.

## JSON, hash ou string?

| | JSON | Hash | String com texto JSON |
| --- | --- | --- | --- |
| Coisas dentro de coisas | Sim | Não | Sim |
| Mudar um pedaço | Sim | Sim, um campo | Não, regrava tudo |
| Listas | Sim | Não | Sim |
| Memória | Maior | Menor | Menor |
| Busca com índice | Sim | Sim | Não |
| Prazo por campo | Não | Sim | Não |

Ficha rasa? Hash. Documento com níveis, que muda aos pedaços? JSON. Só lê e grava inteiro? String.

> [!atencao] Não é um banco de documentos inteiro
>
> Um pedido com 10 mil itens em um só JSON fica caro de mexer. Separe: o pedido em uma chave, e cada grupo de itens em outra. Para buscar por conteúdo entre muitos documentos, crie um [índice](/conceitos/ft-search-no-redis).
