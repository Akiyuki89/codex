> [!definicao]
>
> Um **alerta que ninguém lê** é aquele que toca tanto, ou diz tão pouco, que as pessoas aprenderam a fechar sem abrir. Ele é **pior do que não existir**: dá a sensação de cobertura e esconde o aviso verdadeiro.

> [!analogia] O menino e o lobo
>
> Gritou “lobo!” tantas vezes que, no dia em que o lobo veio, ninguém saiu de casa. A aldeia não era preguiçosa. Ela **aprendeu com os dados**: noventa e nove gritos, nenhum lobo.

```animacao
menino-e-o-lobo
```

Por que isso cansa as pessoas está em [Fadiga de alertas](/conceitos/fadiga-de-alertas). Aqui, o **método** para arrumar.

## Medir antes de opinar

O Prometheus guarda o estado dos próprios alertas, na métrica `ALERTS`. Quantos minutos cada um passou tocando no último mês:

```promql
sort_desc(sum by (alertname) (count_over_time(ALERTS{alertstate="firing"}[30d:1m])))
```

Monte uma tabela com três colunas e preencha com a equipe:

| Alerta | Tocou no mês | Alguém **fez** algo? |
| --- | --- | --- |
| PedidosFalhando | 3 | 3 vezes |
| CpuAlta | 212 | nunca |
| DiscoAcimaDe70 | 31 | 1 vez |
| BackupFalhou | 0 | – |

A terceira coluna decide. `CpuAlta` tem 212 toques e nenhuma ação: sai hoje. `BackupFalhou` nunca tocou, o que pode ser ótimo ou pode querer dizer que a regra está quebrada. Teste.

## Testar no passado

A melhor parte: antes de ligar uma regra, descubra quantas vezes ela **teria tocado**. Uma subconsulta percorre os dias guardados. A pergunta: “com 1%, 5% e 10% de pedidos falhando, por quanto tempo teria tocado na última semana?”.

```promql
count_over_time((fracao_de_falhas > 0.05)[8d:1m])
```

E a mesma, exigindo que o problema **dure** dez minutos. Em minutos, somando as duas lojas:

```text saída
limite   na hora          por 10 minutos
1%       459 min          18 min
5%       150 min          13 min
10%      71 min           0 min
```

Com 1% e sem espera, são **mais de sete horas** de alarme em oito dias. À tarde, com poucos pedidos, **um** erro sozinho já passa de 1%. Com 5% por dez minutos, sobraram 13 minutos, todos do incidente verdadeiro de sexta à noite.

Ninguém precisou discutir se o limite “parece bom”.

## A pergunta de corte

Para cada alerta, complete a frase: **“quando tocar, a pessoa vai ______”**.

- “…voltar a versão” ou “…abrir espaço em disco”: fica.
- “…dar uma olhada”: vira um painel.
- “…esperar passar”: aumente o `for`, ou apague.
- “…avisar outra equipe”: mande **direto** para ela.

## Três destinos, e não um

| Urgência | Vai para | Exemplo |
| --- | --- | --- |
| Agora | telefone de plantão | clientes sem conseguir pedir |
| Hoje | tarefa na fila da equipe | disco enche em quatro dias |
| Bom saber | painel ou relatório | CPU acima da média |

O canal de chat com tudo misturado **não é um destino**. É o lugar onde alertas vão morrer.

## Um hábito

Uma vez por mês, meia hora, com os **cinco** que mais tocaram. Para cada um: consertar a causa, ajustar a regra ou apagar. Não saia da sala com “vamos observar”.

- [ ] Todo alerta tem **dono**
- [ ] Todo alerta de telefone tem [runbook](/conceitos/documentar-com-runbooks)
- [ ] Nenhum toca mais de uma vez por semana sem que se **conserte a causa**
- [ ] Regra nova passa antes pelo **teste do passado**

> [!nao] Silenciar para sempre
>
> Um silêncio de um ano é um alerta apagado que ninguém teve coragem de apagar. Limite os silêncios a poucos dias.

> [!atencao] Agradeça quem apaga
>
> Trocar dez avisos ruins por um bom não aparece em gráfico nenhum. Diga em voz alta que valeu.
