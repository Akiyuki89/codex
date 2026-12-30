> [!definicao]
>
> Um **link** no Grafana leva de um dashboard a outro, ou a qualquer página. O mais útil é o **data link**: ao clicar em um **ponto** ou em uma **linha da tabela**, você vai ao detalhe **daquela** coisa, naquele horário.

> [!analogia] As placas do hospital
>
> Na entrada, “Radiologia, 2º andar”. No corredor, outra placa no ponto exato da curva. Ninguém precisa decorar o prédio. E a **ficha do paciente vai junto**, para ele não contar a história de novo em cada sala.

```animacao
placas-do-hospital
```

## Os três tipos

| Tipo | Onde aparece | Serve para |
| --- | --- | --- |
| **Dashboard link** | no alto da página | ir para páginas irmãs |
| **Panel link** | no canto do quadro | runbook, documentação |
| **Data link** | ao clicar no dado | o detalhe daquela série |

## Links no alto

Na barra lateral, **Link**. Com *Type: Dashboards*, você escolhe uma **etiqueta**, como `pizzaria`, e o Grafana lista todas as páginas que a têm. Criou outra com a mesma etiqueta, ela aparece sozinha.

Ligue sempre **Include current time range** e **Include current template variable values**. Sem eles, a pessoa estava olhando as 20h05 de sexta e cai nas últimas seis horas.

## Data link: clicar na loja

A tabela de lojas mostra a loja 1 em vermelho. O clique deve abrir o detalhe **dela**. No editor do painel, **Data links and actions**, **Add link**:

```text
/d/loja-detalhe?var-loja=${__field.labels.instance}&${__url_time_range}
```

Em um painel com as duas lojas, o Grafana montou estes endereços:

```text saída
/d/loja-detalhe?var-loja=loja-1&from=2026-12-18T17:30:00Z&to=2026-12-18T23:30:00Z&timezone=America%2FSao_Paulo
/d/loja-detalhe?var-loja=loja-2&from=2026-12-18T17:30:00Z&to=2026-12-18T23:30:00Z&timezone=America%2FSao_Paulo
```

Cada um com a **sua** loja, e os dois com o mesmo período. `from` e `to` são o começo e o fim, em horário universal, três horas à frente de Brasília.

## As peças

| Peça | Vira |
| --- | --- |
| `${__field.labels.instance}` | o rótulo da série clicada |
| `${__data.fields.Loja}` | o valor da coluna `Loja`, em tabelas |
| `${__value.raw}` | o número, sem formatação |
| `${__value.time}` | o instante clicado |
| `${__url_time_range}` | `from=…&to=…` do período atual |
| `${loja:queryparam}` | `var-loja=…`, com todas as escolhas |

Digite `$` no campo, e a lista do que vale naquele painel aparece.

## Para fora do Grafana

O endereço pode ser qualquer um:

- O **runbook** do alerta, no painel que ele vigia.
- O pedido no sistema interno: `https://admin.exemplo.com/pedidos/${__data.fields.Pedido}`.
- A lista de versões no GitHub.

## O caminho de uma investigação

**Do geral ao detalhe**

```fluxo
Visão geral: loja 1 vermelha
Detalhe da loja 1, às 20h05
Logs daquele horário
Runbook "pedidos falhando"
```

Com links, são quatro cliques. Sem eles, são quatro buscas, com o horário digitado de novo em cada uma.

Isso também ajuda a **encolher** os dashboards. O detalhe não precisa caber na primeira página, se está a um clique dela.

> [!nao] Link que quebra em silêncio
>
> O endereço usa o **uid** da página de destino. Se alguém recriar o dashboard, o uid muda, e o link passa a dar em nada. Defina uids fixos, como `loja-detalhe`, em arquivo.

> [!atencao] Título que diz para onde
>
> “Clique aqui” não ajuda. Use “Ver a ${__field.labels.instance} em detalhe”: o nome do link também aceita variáveis.
