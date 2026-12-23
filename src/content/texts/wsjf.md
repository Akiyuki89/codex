## Definição

> [!definicao]
>
> **WSJF** (*Weighted Shortest Job First*) prioriza pela divisão entre **o custo de esperar** e **o tamanho do trabalho**. Vem primeiro o que perde mais valor parado e fica pronto mais rápido.

## Como funciona

A conta é **custo do atraso ÷ duração do trabalho**.

No [SAFe](/conceitos/safe), o custo do atraso soma três notas:

- **Valor** para o cliente e para o negócio.
- **Urgência** no tempo.
- **Redução de risco** ou abertura de oportunidades.

## Exemplo

Comparando dois trabalhos:

| Trabalho | Custo do atraso | Duração | WSJF |
| --- | --- | --- | --- |
| Adequação à lei | 20 | 2 | 10 |
| Novo aplicativo | 30 | 10 | 3 |

A adequação vem primeiro, mesmo valendo menos no total.

## Quando usar

> [!sim] Use quando
>
> Há uma fila de trabalhos de tamanhos diferentes e uma só equipe.

> [!nao] Erro comum
>
> Usar notas sem comparar os itens entre si. Elas só fazem sentido como medida relativa.
