> [!definicao]
>
> **Fadiga de alertas** é o que acontece quando uma equipe recebe tantos avisos sem importância que **para de reagir**. No dia do aviso verdadeiro, ele é só mais um. Não é preguiça: é como a atenção de qualquer pessoa funciona.

> [!analogia] O alarme do carro na rua
>
> Toca por causa do caminhão, do gato, do trovão. Na vigésima vez, ninguém vai à janela. Na vigésima primeira, estavam **mesmo** levando o carro. O alarme funcionou perfeitamente. Quem deixou de funcionar foi a vizinhança.

```animacao
alarme-do-carro
```

## Os sinais

- O canal de alertas está **silenciado** no celular de quase todos.
- Alguém diz “ah, esse aí é normal”.
- A primeira reação é **confirmar** sem ler.
- O cliente avisou antes, e o alerta estava lá, no meio de outros quarenta.

## Medir

O Prometheus guarda a situação de cada alerta na métrica `ALERTS`. Os mais barulhentos do mês:

```promql
topk(10,
  sum by (alertname) (
    changes(ALERTS_FOR_STATE[30d]) + 1))
```

`ALERTS_FOR_STATE` guarda a hora em que cada alerta começou. Cada mudança é uma nova ocorrência.

E o total de mensagens enviadas, pelo lado do Alertmanager:

```promql
sum by (integration) (increase(alertmanager_notifications_total[7d]))
```

Para cada um dos dez, faça uma pergunta só: **das últimas vezes que tocou, alguém fez alguma coisa?**

## Testar o limite contra o passado

Quase toda regra barulhenta nasceu de um limite chutado. Antes de ligar uma nova, pergunte ao histórico: “se ela já existisse, quanto teria tocado?”.

A ideia inicial: avisar quando o forno passar de 90%.

```promql
sum_over_time(
  (pizzaria_forno_ocupado / pizzaria_forno_vagas > bool 0.9)[7d:1m])
```

```text resposta
{instance="loja-1", job="pizzaria"} => 71
{instance="loja-2", job="pizzaria"} => 36
```

São **minutos** acima do limite, em uma semana. Somando as lojas, quase duas horas de barulho, todas em noites de movimento, que é quando a Nina ganha dinheiro. A regra seria um desastre.

E a de pedidos falhando?

```promql
sum_over_time((
    sum(rate(http_requests_total{rota="/pedidos", status=~"5.."}[5m]))
  / sum(rate(http_requests_total{rota="/pedidos"}[5m]))
  > bool 0.05)[7d:1m])
```

```text resposta
{} => 68
```

Quando foi isso? Olhando de novo só para os momentos de algum movimento:

```promql
sum_over_time((
    sum(rate(http_requests_total{rota="/pedidos", status=~"5.."}[5m]))
  / (sum(rate(http_requests_total{rota="/pedidos"}[5m])) > 0.02)
  > bool 0.05)[7d:1m])
```

```text resposta
{} => 47
```

Exigir um mínimo de pedidos tirou minutos de madrugada, em que **um** erro sozinho já era uma porcentagem enorme. E ainda falta o `for: 5m`, que ignora os soluços. Dá para imitá-lo pedindo que os últimos cinco minutos estejam **todos** ruins:

```promql
sum_over_time(
  min_over_time((
      sum(rate(http_requests_total{rota="/pedidos", status=~"5.."}[5m]))
    / (sum(rate(http_requests_total{rota="/pedidos"}[5m])) > 0.02)
    > bool 0.05)[5m:1m])[7d:1m])
```

```text resposta
{} => 22
```

De mais de uma hora para pouco mais de vinte minutos, em quatro episódios. Três foram em horas quase sem clientes. O quarto é o problema **de verdade**, o da sexta à noite. Subindo um pouco o mínimo de movimento, só ele sobra, e esta regra pode ir para o telefone.

Esse teste leva dois minutos e evita semanas de sono ruim.

## O que fazer com cada um

| O alerta… | Faça |
| --- | --- |
| Tocou e ninguém fez nada, várias vezes | **apague** |
| É útil, mas pode esperar | mude para `warning`, no chat |
| Vai e volta | aumente o `for`, use `keep_firing_for` |
| Sempre vem junto de outro | agrupe ou iniba |
| Sempre tem a mesma solução | **automatize** a solução |
| É de um serviço de outra equipe | mude o destino |

Apagar dá medo. “E se um dia…?” Mova para um painel por um mês. Se ninguém sentir falta, apague.

## A reunião de meia hora

Uma vez por semana, na troca do plantão:

1. Quantos chamados houve, e quantos **fora do horário**?
2. Para cada um: era real? Havia o que fazer? O texto ajudou?
3. Escolha **um** alerta para consertar ou apagar. Só um.

Em três meses são doze alertas melhores.

## Quanto é aceitável

O livro de SRE do Google usa como referência no máximo **dois chamados por plantão de 12 horas**. Mais do que isso, não sobra tempo para resolver o problema direito, escrever o que aconteceu e evitar a próxima vez.

- [ ] Todo alerta crítico tem **instruções** ligadas a ele
- [ ] Todo alerta tem uma **equipe** dona
- [ ] O canal de avisos é lido por alguém
- [ ] Regra nova foi testada contra a última semana
- [ ] Alguém revisa a lista todo mês

> [!nao] Resolver com mais filtros no celular
>
> Regras de som no telefone escondem o problema só para você. O próximo plantonista recebe tudo de novo. Conserte na origem.

> [!atencao] Conte os que faltaram
>
> Fadiga é metade da história. Anote também as vezes em que o cliente percebeu antes. As duas listas juntas mostram quais regras sobram e quais faltam.
