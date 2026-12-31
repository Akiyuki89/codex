> [!definicao]
>
> O **Performance Advisor** olha o log de consultas lentas do seu cluster e propõe **quais índices criar** e **quais apagar**.

> [!analogia] Mecânico honesto
>
> Ele ouve o motor e diz: "trocando esta peça, para o barulho. E esta aqui **não serve para nada**, pode tirar". Você ainda pergunta o preço e pensa se vale. O carro é seu.

```animacao
mecanico-honesto-mongodb
```

## O que aparece

| Parte | Mostra |
| --- | --- |
| *Create Indexes* | O índice, quantas consultas ele ajuda e o quanto |
| *Drop Indexes* | Índices sem uso, repetidos ou escondidos |
| *Improve Schema* | Listas enormes, muitos `$lookup`, fichas grandes |

## Antes de clicar em "Create"

```ramos
O índice sugerido
Parecido com um que já existe -> Aumente o atual, em vez de criar outro
Ajuda uma consulta que roda uma vez por mês -> Não vale. Rode-a em um secundário
A coleção já tem 10 índices -> Apague algum antes
Consulta frequente, sem parecido -> Crie, e confira o ganho
```

Um exemplo: ele sugere `{ cliente: 1, estado: 1 }` e, em outra linha, `{ cliente: 1, estado: 1, em: -1 }`. O segundo **serve às duas** consultas. Crie só ele.

## A mesma lista no terminal

```bash trecho
atlas performanceAdvisor suggestedIndexes list --processName HOST:27017 --output json
```

## O que mais olhar no Atlas

- **Query Profiler**: um gráfico em que cada bolinha é uma consulta lenta. As que formam uma **linha** são a mesma, repetida.
- **Namespace Insights**: o tempo por coleção.
- **Real-Time**: o que roda agora, com um botão para encerrar.
- **Query Insights**: as consultas que mais somam tempo, com o [$queryStats](/conceitos/querystats).

## O limite do "lento"

O Atlas ajusta sozinho o que considera lento, conforme o seu cluster. Dá para fixar em 100 ms nas opções do projeto. Um limite baixo demais enche o log, e isso também pesa.

> [!nao] Ele só vê o que é lento
>
> Uma consulta de 40 ms, feita mil vezes por minuto, pode nem aparecer. E ele não sabe que aquela tela será desligada na sexta. A sugestão é um **começo** de conversa.

> [!atencao] Crie com nome e motivo
>
> Antes de aceitar, copie o comando e ponha nas suas [migrações](/conceitos/migracoes-no-mongodb). Um índice que só existe porque alguém clicou some no próximo ambiente.
