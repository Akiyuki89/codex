> [!definicao]
>
> O **Azure Synapse** é a plataforma de *data warehouse* anterior ao Fabric. O **Power BI** é a ferramenta de painéis, usada com os dois.

> [!analogia] Armazém e vitrine
>
> O **armazém** guarda tudo organizado por corredor, para achar depressa. A **vitrine** mostra só o que importa para quem passa. Uma vitrine linda com o armazém bagunçado mostra **o preço errado**.

```animacao
armazem-e-vitrine
```

## O Synapse hoje

| Peça | Faz | Equivale no Fabric |
| --- | --- | --- |
| **Dedicated SQL pool** | *Warehouse* com máquinas reservadas | Warehouse |
| **Serverless SQL pool** | SQL direto sobre arquivos do lago | *SQL endpoint* do Lakehouse |
| **Spark pool** | Notebooks | Lakehouse |
| **Pipelines** | Mover dados | Data Factory |

```ramos
E no meu caso?
Projeto novo -> Fabric ou Databricks
Já tenho Synapse e funciona -> Continue, e planeje a migração
Só quero SQL em arquivos do lago, às vezes -> Serverless serve bem
```

A Microsoft oferece um **assistente de migração** do *dedicated pool* para o Fabric.

O *serverless* cobra por dado lido, então o formato do arquivo pesa na conta:

```sql consultar-o-lago.sql
SELECT mes, SUM(total) AS vendas
FROM OPENROWSET(
    BULK 'https://stdadosloja.dfs.core.windows.net/ouro/vendas/ano=2026/**',
    FORMAT = 'PARQUET'
) AS v
GROUP BY mes;
```

> [!atencao] Pool esquecido ligado
>
> O *dedicated pool* cobra **por hora ligado**, usado ou não. Pause fora do horário. É uma das surpresas clássicas da fatura.

## Power BI: o modelo antes do gráfico

O desenho que funciona é a **estrela**: no meio, os **fatos** (cada venda). Em volta, as **dimensões** (data, produto, loja, cliente).

```fluxo
Fatos: uma linha por venda, com números
Dimensões: quem, o quê, quando, onde
Medidas: Vendas = SUM(vendas[total])
Painel: cinco números que levam a uma decisão
```

| Modo | Os dados | Use |
| --- | --- | --- |
| **Import** | Copiados para a memória | Padrão, muito rápido |
| **DirectQuery** | Ficam na origem | Dado de agora, tabelas enormes |
| **Direct Lake** | Lidos do OneLake | No Fabric |

> [!nao] "O meu número não bate com o seu"
>
> Um conta pedidos cancelados, o outro não. Defina *Vendas* **uma vez**, em um modelo compartilhado, e faça todos os relatórios usarem esse modelo.

> [!sim] Um painel, uma pergunta
>
> Antes de desenhar, complete: *"quando este número cair, eu vou…"*. Se ninguém sabe o fim da frase, o gráfico é decoração.

## Cada um vê o seu

O **row-level security** filtra as linhas por pessoa: o gerente de Recife vê Recife. Teste com **View as role**, e lembre que quem **edita** o modelo vê tudo.
