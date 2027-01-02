> [!definicao]
>
> Nesta entrevista, alguém diz: "desenhe um sistema de ingressos", e você tem 45 minutos. Não há resposta única. A pessoa quer ver **como você pensa**: se pergunta, se faz conta, se escolhe com motivo e se percebe onde o próprio desenho quebra.

> [!analogia] O pedreiro que faz perguntas
>
> Você pede "quero uma casa". Um pedreiro já sai desenhando piscina. O outro pergunta: quantas pessoas? O terreno é inclinado? Qual é o dinheiro? Precisa estar pronta quando? Você contrata o **segundo**, antes de ver qualquer desenho.

```animacao
pedreiro-que-pergunta-aws
```

## O roteiro

**45 minutos**

```fluxo
Perguntar, 5 min | quem usa, quanto, o que não pode falhar
Contar, 5 min | chamadas por segundo, tamanho dos dados
Desenho básico, 10 min | o caminho de uma compra, de ponta a ponta
Aprofundar, 15 min | a parte difícil, que costuma ser escolhida com você
Falhas e custo, 7 min | o que quebra primeiro, quanto custa
Fechar, 3 min | o que faria diferente com mais tempo
```

## Um exemplo: venda de ingressos

**Entrevistador:** Desenhe um site de venda de ingressos para shows.

**Você:** Quantas pessoas ao mesmo tempo no maior show?

**Entrevistador:** Duzentas mil pessoas tentando, para 20 mil lugares. A venda abre às 10h.

**Você:** Os lugares são marcados? Podemos vender o mesmo duas vezes?

**Entrevistador:** Marcados. Nunca, em nenhuma hipótese.

Em duas perguntas, apareceu o problema de verdade: **todos ao mesmo tempo, disputando a mesma coisa**. O resto é um site comum.

## A conta em voz alta

```py conta.py
pessoas, lugares = 200_000, 20_000
cliques, minutos = 10, 5
por_segundo = pessoas * cliques / (minutos * 60)
print(f"no pico: {por_segundo:,.0f} chamadas por segundo".replace(",", "."))
print(f"ver o mapa: uns {por_segundo * .95:,.0f}; tentar reservar: uns {por_segundo * .05:,.0f}".replace(",", "."))
print(f"em um dia comum: {2000 * 20 / 86400:.1f} por segundo".replace(".", ","))
```

O resultado:

```text saída
no pico: 6.667 chamadas por segundo
ver o mapa: uns 6.333; tentar reservar: uns 333
em um dia comum: 0,5 por segundo
```

Diga o que ela significa: "o pico é milhares de vezes o dia comum. Não vou manter tudo isso ligado, e não vou deixar todo mundo chegar ao banco".

## O desenho

| Parte | Escolha | Motivo, em uma frase |
|---|---|---|
| Página e mapa | S3 e CloudFront | quase tudo é leitura igual para todos |
| Entrada | sala de espera: um número na fila, liberado aos poucos | o resto do sistema recebe um ritmo conhecido |
| Reserva | DynamoDB, com escrita condicional | "reserve, **se** estiver livre" nunca vende dois |
| Prazo | a reserva vence em 8 minutos | quem desiste devolve o lugar |
| Pagamento | fila e Step Functions | o banco do cartão é lento, e falha |
| Aviso | evento, e um e-mail | não atrasa a compra |

## A parte funda: o lugar duplo

**Entrevistador:** Duas pessoas clicam no mesmo lugar no mesmo milésimo.

**Você:** As duas mandam a mesma gravação com uma condição. Uma passa, e a outra recebe um erro, que vira "este lugar acabou de ser reservado". O banco decide, e não o meu código.

**Entrevistador:** E se o servidor cair depois de reservar?

**Você:** A reserva tem hora para vencer. A condição passa a ser: livre, **ou** vencida. Não dependo de uma limpeza rodar na hora.

Repare: a limpeza automática do DynamoDB pode levar **dias**. Quem diz "ponho um TTL e pronto" cai aqui.

## O que não esquecer de dizer

```ramos
Antes de terminar, fale de
O que quebra primeiro -> a chave quente do mapa de lugares; mostro uma cópia com um segundo de atraso
Como eu saberia -> alarme nas reservas recusadas e na idade da fila de pagamento
Quanto custa -> o dia comum custa pouco; o pico é pago por uso
O que eu não sei -> o limite do meio de pagamento; eu perguntaria a eles
```

A última linha conta **a favor**. Inventar um número que você não tem conta contra.

## Erros que pesam

- desenhar doze caixas antes da primeira pergunta;
- escolher Kubernetes "porque escala", sem dizer o que ele resolve ali;
- usar o nome do serviço no lugar do motivo;
- defender a escolha até o fim, quando a pessoa mostrou um furo. Diga "boa, isso quebra; eu mudaria assim".

## Treinar

Pegue um aplicativo do seu celular por semana. Cronometre 45 minutos, desenhe no papel e **fale em voz alta**. Depois, compare com um dos [projetos desta trilha](/conceitos/projetos-para-o-portfolio-na-aws).

> [!atencao] Decorar o desenho pronto
>
> Há desenhos famosos na internet, e quem entrevista conhece todos. A pessoa muda uma condição, "e se não puder ter fila?", e quem decorou trava. Estude os **motivos**: eles servem para qualquer pergunta.
