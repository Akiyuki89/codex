> [!definicao]
>
> Uma **métrica** é um número acompanhado ao longo do tempo. Uma métrica **para a direção** responde a três perguntas: estamos melhores ou piores? É suficiente? O que vocês precisam que eu decida?

> [!analogia] O médico e o exame
>
> “Sua ferritina está em 14.” E daí? O bom médico diz: “falta ferro. Por isso o cansaço. Um remédio, três meses, e repetimos.” O exame tinha quarenta linhas. Ele mostrou **uma**, a que muda alguma coisa.

```animacao
medico-e-o-exame
```

## O teste do “e daí?”

| Número | E daí? |
| --- | --- |
| 1,2 milhão de tentativas bloqueadas | nada. É o barulho da internet |
| 412 vulnerabilidades abertas | depende: em quê? são muitas? |
| “98% de conformidade” | nos 2% está o quê? |
| **3 de 5 sistemas críticos voltaram dentro do prazo no teste** | dois não voltam. Quais? |

O último gera conversa. Os três primeiros geram silêncio.

## Cinco que funcionam

| Pergunta da direção | Métrica | Meta da escola |
| --- | --- | --- |
| voltamos se tudo cair? | sistemas críticos com volta testada, dentro do prazo | 5 de 5 |
| alguém entra com uma senha roubada? | contas **sem** segundo fator resistente | 0 |
| consertamos a tempo? | falhas graves expostas além do prazo | 0 |
| perceberíamos? | horas entre o alerta de teste e alguém agir | até 4 |
| quem aceitou o quê? | riscos altos sem decisão assinada | 0 |

Quatro têm meta **zero**. Isso é bom: não há porcentagem para se esconder.

## A porcentagem que engana

```py engana.py
grupos = {"alunos": (1180, 1200), "professores": (58, 60), "administradores": (2, 5)}
com, total = (sum(g[i] for g in grupos.values()) for i in (0, 1))
print(f"contas com segundo fator: {com / total:.1%}")
for nome, (c, t) in grupos.items():
    print(f"  {nome:<16} {c:>4} de {t:<5} faltam {t - c}")
```

O resultado:

```text saída
contas com segundo fator: 98.0%
  alunos           1180 de 1200  faltam 20
  professores        58 de 60    faltam 2
  administradores     2 de 5     faltam 3
```

O total é lindo. E três das **cinco** pessoas que podem apagar tudo estão desprotegidas. Sempre abra a média pelo grupo que mais importa.

## Contar o tempo sem mentir

“Corrigimos em 6 dias, em média.” Um caso de 90 dias some no meio de vinte rápidos:

```py tempo.py
from statistics import mean, median

dias = [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9, 90]
prazo = 7
print(f"média {mean(dias):.1f} | metade em até {median(dias):.0f} dias | o pior levou {max(dias)}")
print(f"fora do prazo de {prazo} dias: {sum(d > prazo for d in dias)} de {len(dias)}")
```

O resultado:

```text saída
média 8.6 | metade em até 4 dias | o pior levou 90
fora do prazo de 7 dias: 3 de 20
```

Mostre **quantos passaram do prazo** e conte a história do pior.

## A página

```text relatorio-dezembro.md
SEGURANÇA, DEZEMBRO DE 2026                                             por Eva
EM UMA FRASE   Melhoramos nas senhas; ainda não voltamos do portal dentro do prazo.

                                       nov    dez    meta
Volta testada no prazo                 2/5    3/5    5/5    melhor
Administradores sem segundo fator      4      3      0      melhor, e atrasado
Falhas graves fora do prazo            1      1      0      igual
Alerta de teste até ação (horas)       26     5      4      melhor
Riscos altos sem decisão               0      1      0      PIOR

O QUE ACONTECEU    Um professor caiu em um golpe; senha trocada em 40 minutos.
PRECISO DE VOCÊS   1. Decidir sobre a volta do portal: gastar 18 mil, ou aceitar 1 dia parado.
                   2. Apoio para que as 3 pessoas ativem o segundo fator até sexta.
```

Tem **uma frase**, cinco números, o que piorou em destaque e dois pedidos. Leva dois minutos para ler. O resto fica em anexo, para quem quiser.

## Fale a língua da sala

| Em vez de | Diga |
| --- | --- |
| “RTO de 6h30 contra 4h” | “se cair às 8h, volta depois do almoço” |
| “CVE crítica no Nginx” | “a porta da frente tem um defeito conhecido; conserto na quinta” |
| “phishing com roubo de credencial” | “enganaram um professor e pegaram a senha dele” |

E dinheiro, quando houver: “o ano ruim custa cerca de 450 mil”.

## Cuidado com o que se mede

Toda métrica com prêmio vira jogo. Premie “poucos incidentes”, e as pessoas param de contar. Premie “chamados fechados”, e fecham sem resolver. Prefira medir o que dói **esconder**: testes, tempos e coisas vencidas.

- [ ] Uma página, todo mês, no mesmo formato
- [ ] Até seis números, com meta e mês anterior
- [ ] O que piorou, dito primeiro
- [ ] Pedido com valor e prazo
- [ ] A mesma régua por um ano

> [!nao] Tudo verde
>
> Um painel sem nenhum vermelho diz que as metas são fáceis ou que alguém está com medo. A direção experiente desconfia.

> [!atencao] Pergunte depois
>
> “Qual destes números mudou o que vocês fariam?” O que nunca muda nada sai da página.
