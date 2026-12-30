> [!definicao]
>
> O painel **Stat** mostra **um número** em letras grandes. O painel **Gauge** mostra um número dentro de uma **escala**, como um velocímetro. Os dois respondem “como está **agora**?”.

> [!analogia] A balança e o tanque
>
> A balança dá um **número**: 72 kg. O marcador do tanque não diz quantos litros há. Ele mostra **quanto resta até o vazio**. Um marcador sem as letras “cheio” e “vazio” seria só um ponteiro bonito.

```animacao
balanca-e-tanque
```

## Stat

A pergunta: quantos acessos por segundo a pizzaria recebe agora?

```promql
sum(rate(http_requests_total[5m]))
```

### Qual número?

A consulta traz **centenas** de valores, um para cada momento do período. O Stat precisa ficar com **um**. Quem decide é o campo **Calculation**, em *Value options*. A mesma consulta, das 14h30 às 20h30, com quatro escolhas:

```text saída
Last *          6.18 req/s
Mean            1.52 req/s
Max             6.18 req/s
Min             0.119 req/s
```

Todos corretos e todos diferentes. O padrão é **Last \***, o último valor que não está vazio. É o que se espera de “agora”. Se usar outro, **diga no título**: “Pico de acessos no período”.

### O risquinho no fundo

**Graph mode: Area** desenha a linha do período, sem eixo, atrás do número. É barato e útil: 6,18 **subindo** e 6,18 **despencando** são notícias diferentes.

### Um Stat, várias caixas

Se a consulta devolve várias séries, aparece uma caixa para cada. Com `up`, você tem um mural de serviços no ar. Em **Value mappings**, troque `1` por “no ar” e `0` por “fora”.

## Gauge

A pergunta agora é “quanto falta?”:

```promql
max by (instance) (pizzaria_forno_ocupado / pizzaria_forno_vagas)
```

```text saída
loja-1: 91.7%
loja-2: 100%
```

Três ajustes fazem dele um bom medidor, todos em *Standard options* e *Thresholds*:

1. **Min** 0 e **Max** 1. Sem eles, a escala vai do menor ao maior valor **visto**, e o ponteiro no fim não quer dizer cheio.
2. **Unit**: `Percent (0.0-1.0)`.
3. **Thresholds**: laranja a partir de 0,8, vermelho a partir de 0,95.

## Quando não usar Gauge

Acessos por segundo têm máximo? Não um que você conheça. Então o velocímetro fica com um limite inventado, e o ponteiro no meio não informa nada. Use Stat.

O Gauge ocupa muito espaço para mostrar um número só. Com mais de três ou quatro, troque por **Bar gauge**: barras horizontais, lado a lado, na mesma escala.

| Pergunta | Painel |
| --- | --- |
| Quantos agora? | Stat |
| Quanto falta para o limite? | Gauge |
| Qual das dez está mais cheia? | Bar gauge |
| Está subindo ou descendo? | Time series |

> [!nao] Encher a tela de números
>
> Doze Stats coloridos no alto da página parecem um cassino. Escolha os três ou quatro que dizem **se está tudo bem**. O resto vira gráfico.

> [!atencao] Consulta instantânea é mais leve
>
> Se não vai mostrar o risquinho, mude **Type** para *Instant* nas opções da consulta. Ele pede um ponto, e não centenas.
