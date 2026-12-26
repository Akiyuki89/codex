> [!definicao]
>
> O custo é **tempo de máquina vezes o preço do sistema**. O desempenho é quanto o time espera. Otimizar mexe nos dois.

> [!analogia] A corrida de táxi
>
> Você paga por minuto, e **qualquer fração vira um minuto inteiro**. Dez corridas de vinte segundos custam dez minutos. Uma corrida só, de três minutos e meio, custa quatro.

## A tabela

Valores por minuto, consultados em dezembro de 2026:

| Máquina padrão | Preço | Comparado ao Linux |
| --- | --- | --- |
| Linux, 1 núcleo | US$ 0,002 | 0,3× |
| Linux ARM, 2 núcleos | US$ 0,005 | 0,8× |
| Linux, 2 núcleos | US$ 0,006 | 1× |
| Windows, 2 núcleos | US$ 0,010 | 1,7× |
| macOS | US$ 0,062 | 10× |

O plano gratuito inclui **US$ 12 por mês**, o que dá 2.000 minutos de Linux comum. Confira a [página de preços](https://docs.github.com/pt/billing/reference/actions-runner-pricing), porque isso muda.

```animacao
taximetro-do-ci
```

## A conta de um time

```text
Pipeline com 4 jobs de 2 min e 10 s cada  → 4 × 3 = 12 min
30 execuções por dia × 22 dias             → 7.920 min
7.920 × US$ 0,006                          → US$ 47,52
```

Juntando os 4 jobs em um de 7 minutos: 4.620 minutos, ou US$ 27,72.

## A ordem de otimizar

```ramos
Do mais barato ao mais trabalhoso
Não rodar -> cancelar execuções antigas, filtrar caminhos, pular rascunhos
Reaproveitar -> cache de dependências e de build
Baixar menos -> checkout raso, imagens menores
Paralelizar -> dividir testes lentos entre máquinas
Máquina maior -> só depois de medir
```

## Dividindo testes

```yaml
strategy:
  matrix:
    parte: [1, 2, 3, 4]
steps:
  - run: npx vitest run --shard=${{ matrix.parte }}/4
```

> [!atencao] Meça antes
>
> Veja quanto dura **cada passo** na aba Actions. Se `npm ci` leva 90 segundos e os testes 20, dividir os testes só multiplica os 90. Para acompanhar ao longo do tempo, use [traces no pipeline](/conceitos/traces-no-pipeline).

> [!sim] Um teto para não ter surpresa
>
> Em **Settings → Billing → Budgets**, defina um limite de gasto. Junto com `timeout-minutes` em todo job, ele evita a conta inesperada.
