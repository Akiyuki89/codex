> [!definicao]
>
> O **Basin** é a plataforma de dados da Cloudflare. Ela recebe um fluxo de **eventos** (cliques, vendas, leituras de sensor), guarda tudo no [R2](/conceitos/r2-da-cloudflare) num formato de tabela aberto, o **Apache Iceberg**, e responde perguntas em SQL. Até pouco tempo, as peças se chamavam Cloudflare Pipelines, R2 Data Catalog e R2 SQL.

> [!analogia] A água da cidade
>
> O rio traz água o tempo todo, com folha e barro. A **estação de tratamento** limpa. A **caixa-d'água** guarda muito, por muito tempo. E a **torneira** entrega só o copo que você pediu. Ninguém bebe direto do rio, e ninguém esvazia a caixa para encher um copo.

```animacao
agua-da-cidade-cloudflare
```

## As três peças

| Peça | Faz | Nome antigo |
| --- | --- | --- |
| **Basin Pipelines** | Recebe eventos por HTTP ou por um Worker, transforma com SQL e grava no R2 | Cloudflare Pipelines |
| **Basin Catalog** | Sabe quais arquivos formam cada tabela e cuida da arrumação | R2 Data Catalog |
| **Basin SQL** | Lê as tabelas e responde | R2 SQL |

Em dezembro de 2026, as três estão liberadas para uso geral, e o Pipelines pede o plano pago do Workers. Tutoriais com os nomes antigos ainda valem como ideia.

## Por que não pôr tudo num banco

Um banco comum guarda a linha inteira junta. Para somar **uma** coluna, ele lê todas. Os arquivos do Basin (Parquet) guardam cada coluna separada. A diferença, num modelo:

```js colunas.mjs
const linhas = Array.from({ length: 50_000 }, (_, i) => ({
  dia: "2026-12-30", pagina: `/produto/${i % 200}`, navegador: "Mozilla/5.0 (X11; Linux x86_64) exemplo", ms: i % 900,
}));
const porLinha = linhas.map((l) => JSON.stringify(l)).join("\n").length;
const soMs = JSON.stringify(linhas.map((l) => l.ms)).length;
console.log("para somar os ms, lendo linhas inteiras:", (porLinha / 1e6).toFixed(1), "MB");
console.log("lendo só a coluna ms:                   ", (soMs / 1e6).toFixed(1), "MB");
```

```text quantos bytes para a mesma soma
para somar os ms, lendo linhas inteiras: 5.4 MB
lendo só a coluna ms:                    0.2 MB
```

O Parquet ainda comprime cada coluna, então a distância real costuma ser maior.

## Montar o caminho

Os comandos são os do guia oficial. Eles criam coisas na conta e não foram executados aqui:

```bash
npx wrangler basin pipelines setup --name visitas
npx wrangler basin pipelines streams list
```

O primeiro faz perguntas e cria três coisas: a entrada (*stream*), a transformação (*pipeline*) e o destino (*sink*). O segundo mostra o número da entrada, que vai no Worker:

```json trecho do wrangler.jsonc
{
  "pipelines": [{ "binding": "VISITAS", "pipeline": "ID-DA-ENTRADA" }]
}
```

```js trecho do Worker
ctx.waitUntil(env.VISITAS.send([{ pagina: url.pathname, ms, quando: new Date().toISOString() }]));
```

O nome dos campos do binding pode mudar: copie o trecho que o próprio `setup` mostra.

## Limpar na entrada

Entre a entrada e o destino, um SQL escolhe o que vale a pena guardar:

```sql transformação
INSERT INTO visitas_limpas
SELECT pagina, ms, quando FROM visitas WHERE pagina NOT LIKE '/health%';
```

É também o lugar de **tirar dado pessoal** antes que ele seja gravado.

## Perguntar

```bash
npx wrangler basin sql query "NOME-DO-ARMAZEM" "SELECT pagina, COUNT(*) AS visitas FROM default.visitas_limpas GROUP BY pagina ORDER BY visitas DESC LIMIT 10"
```

O formato é aberto. Os **mesmos arquivos** podem ser lidos pelo Spark, pelo DuckDB ou pelo Snowflake, sem taxa de saída do R2.

## Quanto custa

De **dezembro de 2026**, sem contar o R2, que é cobrado à parte:

| | Incluído por mês | Depois |
| --- | --- | --- |
| Receber eventos | Sem limite | US$ 0 |
| Transformar com SQL | 50 GB | US$ 0,04 por GB |
| Gravar em Parquet ou Iceberg | 50 GB | US$ 0,06 por GB |
| Consultar | 10 GB lidos | US$ 2,50 por TB |

Cada consulta conta no mínimo **10 MB**. Muitas perguntinhas custam mais do que uma bem feita.

```ramos
Basin ou Analytics Engine?
Pense no tamanho e no prazo
Métrica do meu Worker, três meses bastam -> Analytics Engine
Eventos por anos, com todos os detalhes -> Basin
Um painel que responde em milissegundos -> D1 com os números já somados
Poucos milhares de linhas por dia -> D1 dá conta
```

> [!nao] Data lake não é banco de aplicação
>
> A resposta leva segundos, e o evento demora a aparecer, porque é gravado em lotes. Não use para mostrar o pedido que a pessoa acabou de fazer.

> [!atencao] Decida os campos antes de ligar
>
> Trocar o nome de um campo depois de um ano de dados deixa duas épocas na mesma tabela. Escreva a lista: nome, tipo e **quem vai usar**. O que ninguém vai usar não entra.
