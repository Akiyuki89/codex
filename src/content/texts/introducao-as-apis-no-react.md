## O que é uma API?

> [!definicao]
>
> Uma **API** (Application Programming Interface) é um conjunto de regras que permite a um programa pedir dados ou ações a outro. No front-end, quase sempre é um endereço que responde **JSON** por HTTP.

Uma comparação ajuda a guardar a ideia:

> [!analogia]
>
> É o garçom do restaurante. Você não entra na cozinha: faz o pedido pelo cardápio e recebe o prato pronto.

O React não traz uma forma própria de fazer requisições. Ele cuida da tela, e você escolhe como buscar.

## Os estados de uma busca

Toda leitura remota tem pelo menos estes:

### Carregando

Ainda não há resposta. Mostre algo no lugar.

### Com dados

Deu certo. Mostre o conteúdo.

### Vazio

Deu certo, mas não há nada. Diga isso, e o que fazer a seguir.

### Com erro

Falhou. Explique e ofereça tentar de novo.

---

> [!nao] Lista vazia não é carregando
>
> Começar com `[]` e mostrar “Nenhum produto” enquanto os dados chegam é um engano comum. Guarde a situação separada dos dados.

## As ferramentas

| Ferramenta | O que faz |
| --- | --- |
| `fetch` | Faz a requisição. Já vem no navegador |
| Axios | Também faz a requisição, com mais conforto |
| TanStack Query | Guarda, atualiza e reaproveita respostas |
| Apollo Client | O mesmo, para APIs GraphQL |

As duas primeiras **buscam**. As duas últimas **gerenciam** o que foi buscado. É comum combinar uma de cada.

## Segurança

> [!atencao] Tudo que vai para o navegador é público
>
> Uma chave secreta em uma variável como `VITE_CHAVE` aparece no JavaScript de qualquer visitante. Se a API exige segredo, chame-a pelo **seu servidor**.
