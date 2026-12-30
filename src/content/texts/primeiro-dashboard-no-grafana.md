> [!definicao]
>
> Criar um **dashboard** é montar uma página com quadros. Para cada quadro você escolhe **três coisas**: a consulta, o tipo de desenho e a unidade. O resto é acabamento.

> [!analogia] O mural da cozinha
>
> A Nina pendurou um quadro na cozinha com três coisas: **quantos pedidos** há na fila, **quantos voltaram** e **quanto demora** cada um. Ela poderia ter pendurado trinta. Com três, quem passa correndo com uma bandeja na mão entende.

```animacao
mural-da-cozinha
```

## Antes de clicar

Que pergunta a página responde? A nossa: **“os clientes estão conseguindo pedir?”**. Três números dizem isso:

| Quadro | Pergunta |
| --- | --- |
| Pedidos por segundo | há movimento? |
| Pedidos que falham | alguém está sendo barrado? |
| Demora | alguém está esperando demais? |

## O primeiro quadro

1. No menu, **Dashboards**, botão **New** e depois **New dashboard**.
2. À direita, em **Add**, clique no desenho embaixo de **Panel**. Surge um quadro vazio.
3. Clique em **Configure visualization**.

A tela do editor tem três partes: o **gráfico** em cima, a **consulta** embaixo e as **opções** à direita.

4. Na consulta, troque **Builder** por **Code** e cole:

```promql
sum(rate(http_requests_total{rota="/pedidos"}[$__rate_interval]))
```

5. Clique em **Run queries**. À direita, em *Suggestions*, aparecem desenhos com os **seus** dados. Escolha **Time series**.
6. Em **Panel options**, no **Title**, escreva `Pedidos por segundo`.
7. Mais abaixo, em **Standard options**, no campo **Unit**, escolha `requests/sec`.
8. No alto, clique em **Back**.

O **Builder** monta a consulta com menus. É bom para descobrir nomes. O **Code** é melhor para colar e entender.

## Os outros dois

Repita, trocando a consulta e a unidade.

**Pedidos que falham**, unidade `Percent (0.0-1.0)`:

```promql
  sum(rate(http_requests_total{rota="/pedidos", status=~"5.."}[$__rate_interval]))
/ sum(rate(http_requests_total{rota="/pedidos"}[$__rate_interval]))
```

**Demora de 95% dos pedidos**, unidade `seconds (s)`:

```promql
histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket{rota="/pedidos"}[$__rate_interval])))
```

## O que é $__rate_interval

O Grafana calcula a janela do `rate` conforme o **zoom**. Olhando uma hora, ela é curta. Olhando um mês, é longa. E nunca é menor do que quatro coletas.

Com um `[5m]` fixo, ao olhar um mês cada ponto do gráfico representa horas, mas a conta só enxerga os últimos cinco minutos de cada uma. Os picos do meio **somem**.

## Salvar

Clique em **Save**, dê um **Title** e escolha a **Folder**.

- Ruim: `New dashboard 3`, `teste`, `Beto`.
- Bom: `Pizzaria: pedidos`.

## O resultado

O Grafana guarda a página como um texto em JSON. Os três quadros, lidos de volta:

```text saída
Pedidos por segundo: timeseries, unidade reqps
Pedidos que falham: timeseries, unidade percentunit
Demora de 95% dos pedidos: timeseries, unidade s
```

E o que eles mostram na sexta-feira:

```text saída
hora   pedidos/s  falham  demora
19:30      0.49     0.0%   0.89 s
20:00      0.64     0.5%   0.95 s
20:30      0.75     5.6%   2.61 s
```

Lendo da esquerda para a direita: o movimento cresce, e a partir das 20h os erros e a demora sobem **juntos**. Em três quadros, já se sabe que há um problema e **desde quando**.

## Acabamento que vale a pena

- [ ] Todo quadro tem **unidade**? “0,95” sem unidade pode ser qualquer coisa.
- [ ] O título é uma **frase que o Beto entenderia** sem você ao lado?
- [ ] O eixo dos percentuais começa em **zero**?
- [ ] O período padrão faz sentido, como as últimas 6 horas?

> [!nao] Começar com quinze quadros
>
> Um dashboard cheio não responde nada. Faça três, use por uma semana e acrescente só o que **fez falta**.

> [!atencao] Duplique em vez de recomeçar
>
> Com um painel selecionado, há **Duplicate**. Troque a consulta e mantenha unidade, cores e tamanho iguais.
