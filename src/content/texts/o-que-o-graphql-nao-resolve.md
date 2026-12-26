> [!definicao]
>
> O GraphQL resolve **como pedir** e **como descrever** os dados. Ele não decide quem pode ver, não deixa o banco rápido e não mantém serviços em acordo.

> [!analogia] O cardápio bonito
>
> Um cardápio claro ajuda muito, mas não contrata cozinheiro, não confere a idade de quem pede vinho e não garante que o estoque bate com a despensa.

## O que continua com você

| Assunto | O que o GraphQL faz | O que falta fazer |
| --- | --- | --- |
| **Autorização** | Nada | Checar permissão [na regra de negócio](/conceitos/autorizacao-no-graphql) |
| **Validação de regra** | Confere só o tipo | E-mail válido, estoque, prazo |
| **Desempenho** | Roda os resolvers | Evitar [N+1](/conceitos/problema-n-mais-1), cache, índices |
| **Abuso** | Aceita qualquer consulta válida | [Limitar](/conceitos/limites-no-graphql) profundidade e custo |
| **Consistência** | Junta respostas | Transações, eventos, [saga](/conceitos/saga-com-rabbitmq) |

## Quando ele costuma valer

> [!sim] Bom sinal
>
> Várias telas ou aplicativos com necessidades diferentes, dados bem ligados entre si e um time disposto a cuidar do schema.

> [!nao] Mau sinal
>
> Um CRUD pequeno com um cliente só, upload de arquivos como função principal ou uma API pública simples, em que o cache por endereço resolve quase tudo.

> [!atencao] "Vamos usar GraphQL para ficar rápido"
>
> Ele reduz **viagens e bytes**. O tempo no banco continua igual, e pode até piorar se cada campo fizer a sua própria busca.
