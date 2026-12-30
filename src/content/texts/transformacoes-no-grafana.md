> [!definicao]
>
> Uma **transformação** é um passo que o Grafana aplica aos dados **depois** de recebê-los e **antes** de desenhar: juntar duas respostas, esconder colunas, trocar nomes, fazer uma conta. A fonte não fica sabendo.

> [!analogia] A bancada do cozinheiro
>
> Do mercado chegam sacolas separadas. Antes do prato há uma **bancada**, onde se junta, descasca e corta. A ordem importa: primeiro lavar, depois picar. E o que já vem **picado do mercado** poupa bancada.

```animacao
bancada-do-cozinheiro
```

## O objetivo

Uma tabela por loja com movimento, espaço livre e tamanho do disco. São três métricas diferentes, então três consultas: **A**, **B** e **C**.

```promql
sum by (instance) (rate(http_requests_total[5m]))
max by (instance) (node_filesystem_avail_bytes)
max by (instance) (node_filesystem_size_bytes)
```

Todas com *Format: Table* e *Type: Instant*.

Sem transformação, o painel mostra **uma** das respostas e um seletor para trocar entre elas:

```text saída
Time      instance  Value #A
20:30:00  loja-1    3.75
20:30:00  loja-2    2.43
```

## Passo 1: juntar

Em **Transformations**, **Add**, **Join by field**. *Field*: `instance`. *Mode*: `OUTER`.

```text saída
instance  Time 1    Value #A  Time 2    Value #B  Time 3    Value #C
loja-1    20:30:00  3.75      20:30:00  6.53 Bil  20:30:00  80 Bil
loja-2    20:30:00  2.43      20:30:00  62.3 Bil  20:30:00  120 Bil
```

As três viraram uma. O Grafana chamou os valores de `#A`, `#B` e `#C`, conforme a consulta.

*OUTER* mantém as lojas que faltam em alguma resposta, com um vazio no lugar. *INNER* só mostra as que aparecem em **todas**.

## Passo 2: calcular

**Add field from calculation**, *Mode: Binary operation*, `Value #B` / `Value #C`. O nome da coluna nova: `Livre`.

```text saída
instance  Time 1    Value #A  Time 2    Value #B  Time 3    Value #C  Livre
loja-1    20:30:00  3.75      20:30:00  6.53 Bil  20:30:00  80 Bil    0.0816
loja-2    20:30:00  2.43      20:30:00  62.3 Bil  20:30:00  120 Bil   0.519
```

## Passo 3: organizar

**Organize fields by name**: clique no olho para esconder, arraste para ordenar e escreva os nomes.

```text saída
Loja    Acessos por segundo  Livre
loja-1  3.75                 8.16%
loja-2  2.43                 51.9%
```

Com a unidade *Percent (0.0-1.0)* na coluna `Livre`, por um override, está pronta.

## As que você vai usar

| Transformação | Faz |
| --- | --- |
| **Join by field** | junta respostas por uma coluna em comum |
| **Organize fields by name** | esconde, ordena e renomeia |
| **Add field from calculation** | conta entre colunas |
| **Reduce** | cada série vira um número: último, máximo… |
| **Filter data by values** | só as linhas que passam em uma condição |
| **Sort by** | ordena |
| **Group by** | agrupa, como no SQL |
| **Rename fields by regex** | limpa nomes em massa |

## A ordem importa

Cada passo recebe o resultado do **anterior**. Se você organizar antes de calcular e esconder `Value #B`, a conta não acha mais a coluna.

O ícone de **inseto**, em cada passo, mostra o que entrou e o que saiu. É o primeiro lugar a olhar quando algo some.

## PromQL ou transformação?

A coluna `Livre` poderia ter nascido na consulta:

```promql
node_filesystem_avail_bytes / node_filesystem_size_bytes
```

É **melhor** assim. O Prometheus faz a conta, o alerta pode usar a mesma expressão, e o navegador recebe menos dados.

Use transformação quando:

- os dados vêm de **fontes diferentes**, como Prometheus e PostgreSQL;
- a mudança é de **aparência**: nomes, ordem, colunas;
- a fonte **não sabe** fazer a conta.

> [!nao] Trazer dez mil linhas para filtrar no navegador
>
> O painel trava, e o celular do plantão mais ainda. Filtre na consulta. A transformação é para o que já chegou pequeno.

> [!atencao] Duas fontes em um painel
>
> Escolha **Mixed** como fonte de dados. Cada consulta passa a ter a sua, e um *Join by field* une a loja que está no banco com a métrica dela.
