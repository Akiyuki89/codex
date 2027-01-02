> [!definicao]
>
> **Custo por time** responde "quanto a minha área gastou?". **Custo por cliente** responde "este cliente dá lucro?". O primeiro sai das [etiquetas](/conceitos/etiquetas-de-alocacao-na-aws). O segundo precisa de uma medida que só o **seu programa** tem.

> [!analogia] O rateio do churrasco
>
> Dez pessoas, uma conta. A cerveja foi de quatro delas, e cada uma paga a sua. O carvão é de todos. Dividir por **cabeça**? Por **quanto cada um comeu**? O Rui comeu por três. Qualquer regra serve, se for combinada **antes de acender o fogo**. Depois da conta, toda regra parece roubo.

```animacao
rateio-do-churrasco-aws
```

## O gasto de cada um

```sql equipes.sql
SELECT coalesce(resource_tags['user_equipe'], '(sem dono)') AS equipe,
       CAST(sum(line_item_unblended_cost) AS DOUBLE) AS dolares
FROM fatura
WHERE line_item_usage_start_date >= TIMESTAMP '2026-12-01 00:00:00'
  AND line_item_line_item_type = 'Usage'
GROUP BY 1
ORDER BY 2 DESC
```

```text dezembro na fatura de exemplo
equipe      dolares
----------  -------
loja         664,59
plataforma   302,04
relatorios   209,16
(sem dono)   153,56
```

A `plataforma` não vende nada: ela mantém a rede que os outros usam. Esse é o **carvão**.

## Três jeitos de dividir o comum

```py rateio.py
direto = {"loja": 664.59, "relatorios": 209.16}
comum = 302.04
fixo = {"loja": .5, "relatorios": .5}
gb_no_nat = {"loja": 794, "relatorios": 1710}          # medido nos registros da rede

def parte(pesos):
    t = sum(pesos.values()); return {k: comum * v / t for k, v in pesos.items()}

print(f"{'regra':26}{'loja':>8}{'relatórios':>12}")
for nome, pesos in (("partes iguais", fixo), ("proporcional ao gasto", direto), ("por uso medido", gb_no_nat)):
    p = parte(pesos)
    print(f"{nome:26}{direto['loja'] + p['loja']:8.0f}{direto['relatorios'] + p['relatorios']:12.0f}")
```

```text a mesma fatura, três resultados
regra                         loja  relatórios
partes iguais                  816         360
proporcional ao gasto          894         281
por uso medido                 760         415
```

Os relatórios custam entre US$ 281 e US$ 415, conforme a regra. Só a terceira aponta quem **causou** o gasto do NAT. As outras duas fazem a loja pagar pelo robô do vizinho.

| Regra | Vantagem | Use quando |
|---|---|---|
| Partes iguais | todo mundo entende | o valor é pequeno |
| Proporcional | acompanha o tamanho de cada um | não há medida melhor |
| Por uso | justa, e estimula a economia | o valor compensa o trabalho de medir |

## Categorias de custo

A AWS aplica essas regras sozinha com **Cost Categories**. Você define grupos e diz como dividir o comum:

```json regras.json
[
  { "Value": "Loja",       "Rule": { "Tags": { "Key": "equipe", "Values": ["loja"] } } },
  { "Value": "Relatorios", "Rule": { "Tags": { "Key": "equipe", "Values": ["relatorios"] } } },
  { "Value": "Plataforma", "Rule": { "Tags": { "Key": "equipe", "Values": ["plataforma"] } } }
]
```

```json divisao.json
[{ "Source": "Plataforma", "Targets": ["Loja", "Relatorios"], "Method": "PROPORTIONAL" }]
```

```bash
aws ce create-cost-category-definition --name produto \
  --rule-version CostCategoryExpression.v1 --default-value "Sem dono" \
  --rules file://regras.json --split-charge-rules file://divisao.json \
  --query EffectiveStart --output text
```

```text saída
2027-01-01T00:00:00Z
```

Ela vale desde o começo do mês corrente. Os métodos são `EVEN`, `FIXED` e `PROPORTIONAL`. A regra "por uso medido" não existe pronta: calcule os percentuais e use `FIXED`. A categoria aparece no Cost Explorer e no Budgets, e aceita regra por **conta**, o que cobre os recursos sem etiqueta.

## Mostrar ou cobrar

- **Mostrar** (*showback*): todo mês cada time vê o seu número. Nenhum dinheiro muda de mão.
- **Cobrar** (*chargeback*): o valor sai do orçamento da área.

Comece mostrando, por uns três meses. O primeiro relatório sempre tem erro, e erro em uma cobrança vira guerra.

## Por cliente

Com muitos clientes no mesmo sistema, a etiqueta não alcança: o banco é um só. O programa precisa anotar **quem** usou **quanto**. Uma linha por pedido, com quatro medidas:

```py cliente.py
FATURA = {"banco": 248.40, "computação": 75.82, "logs": 121.46, "saída": 45.55}
USO = {  # medido pelo programa: ms de banco, ms de processador, MB de log, MB de saída, mensalidade
    "Mercado Sol":     (310, 420, 900, 9100, 300),
    "Padaria Lua":     (95, 160, 350, 2600, 120),
    "Empório Central": (1450, 610, 4100, 5200, 300),
    "Feira do Zé":     (22, 40, 90, 700, 60)}

soma = [sum(u[i] for u in USO.values()) for i in range(4)]
print(f"{'cliente':17}{'custa':>7}{'paga':>6}{'sobra':>7}   maior item")
for nome, u in USO.items():
    partes = {k: v * u[i] / soma[i] for i, (k, v) in enumerate(FATURA.items())}
    c = sum(partes.values())
    print(f"{nome:17}{c:7.0f}{u[4]:6}{u[4] - c:7.0f}   {max(partes, key=partes.get)}")
```

```text exemplo com quatro clientes
cliente            custa  paga  sobra   maior item
Mercado Sol          111   300    189   banco
Padaria Lua           37   120     83   banco
Empório Central      334   300    -34   banco
Feira do Zé            9    60     51   banco
```

Dois clientes pagam a mesma mensalidade, e um deles dá prejuízo. Antes de aumentar o preço, olhe o maior item: pode ser **uma** consulta ruim que só aparece com os dados daquele cliente. O [SaaS do projeto integrador](/conceitos/limites-e-custo-por-cliente-na-aws) mostra a medição completa.

No Kubernetes, o [split cost allocation](/conceitos/custo-por-time-no-eks) divide a máquina entre os pods. O mesmo recurso vale para tarefas do ECS.

> [!atencao] Precisão demais
>
> O time passou dois meses medindo cada centavo por cliente, com um sistema que custava mais que a diferença encontrada. Para decidir preço, acertar **mais ou menos 20%** resolve. Meça só os dois maiores itens da conta e divida o resto na proporção.
