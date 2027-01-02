> [!definicao]
>
> Um plano que nunca rodou é uma esperança. O **ensaio** troca de região com tudo funcionando, em um horário tranquilo, com gente olhando. É assim que você descobre que faltava um segredo na Virgínia, numa terça às 10h, e não numa sexta às 20h.

> [!analogia] O simulado de incêndio
>
> Ninguém espera o fogo para descobrir que a porta de saída está trancada. Toca o sino, todos descem, e alguém **cronometra**. Na primeira vez, leva doze minutos e uma pessoa fica presa no banheiro. Na terceira, leva quatro. O prédio é o mesmo. O que mudou foi o treino.

```animacao
simulado-de-incendio-aws
```

## Quatro ensaios, do leve ao pesado

| Ensaio | O que faz | Frequência |
|---|---|---|
| **Leitura em voz alta** | o time lê o roteiro e procura buracos | a cada mudança grande |
| **Reserva sozinha** | testes automáticos contra a Virgínia, sem clientes | todo dia |
| **Troca planejada** | clientes de verdade vão para a Virgínia por uma hora | duas vezes por ano |
| **Corte surpresa** | a entrada de São Paulo é fechada sem aviso ao time | quando os outros já entediam |

O segundo custa quase nada e pega a maioria dos problemas. Um pedido de mentira, feito a cada cinco minutos do começo ao fim, avisa no dia em que a reserva quebra.

## O roteiro da troca planejada

**Terça, 10h**

```fluxo
Conferir | atraso da cópia abaixo de 1 s; a Virgínia passa nos testes
Crescer | a reserva vai ao tamanho cheio, e espera ficar pronta
Pausar | agendamentos e filas de São Paulo param
Trocar o banco | switchover; gravações param por um ou dois minutos
Trocar o tráfego | fechar a trava: o Route 53 muda o nome
Conferir | um pedido de verdade, um pagamento, um relatório
Ligar | agendamentos na Virgínia
```

```bash trocar o banco, sem perda
aws rds switchover-global-cluster --region sa-east-1 \
  --global-cluster-identifier quitanda-loja \
  --target-db-cluster-identifier arn:aws:rds:us-east-1:123456789012:cluster:loja-virginia

aws rds describe-global-clusters --global-cluster-identifier quitanda-loja \
  --query 'GlobalClusters[0].GlobalClusterMembers[].[DBClusterArn,IsWriter]' --output text
```

O banco vem **antes** do tráfego. Na ordem inversa, as pessoas chegam a uma Virgínia que ainda não aceita gravação.

## Na emergência, a ordem muda

São Paulo não responde. Não dá para esperar a cópia alcançar:

```ramos
O que está acontecendo?
O problema é só nosso -> desfaça a última publicação; não troque de região
A AWS confirma o problema, e ele tem prazo curto -> pese: a troca também leva 15 minutos
Sem prazo, ou passou do combinado -> failover com perda aceita, decidido por quem tem autoridade
```

```bash aceita perder o que não atravessou
aws rds failover-global-cluster --region us-east-1 --allow-data-loss \
  --global-cluster-identifier quitanda-loja \
  --target-db-cluster-identifier arn:aws:rds:us-east-1:123456789012:cluster:loja-virginia
```

Repare no `--region us-east-1`: o pedido é feito à região **que está de pé**. Essa regra vale para tudo no roteiro. Um passo que depende do console de São Paulo não é um passo.

Antes de trocar, garanta que São Paulo **não volte a gravar** sozinha. Se ela acordar no meio e aceitar pedidos, você terá duas verdades. A `trava` fechada resolve, desde que ela viva fora de São Paulo.

## Quem decide

Escreva nomes, e não cargos:

- quem **decide** trocar: Bia; na falta dela, Rui;
- quem **executa**: a pessoa de plantão, lendo o roteiro;
- quem **fala** com as lojas: Duda.

Às 3 da manhã, a dúvida "posso fazer isso?" gasta mais tempo que o comando.

## O que medir

| Medida | Para quê |
|---|---|
| Hora em que começou e em que alguém percebeu | quase sempre, o maior pedaço |
| Duração de cada passo | mostra o que automatizar primeiro |
| Pedidos confirmados que não estão do outro lado | o RPO de verdade |
| Passos feitos de memória | viram linha no roteiro |

Some: perceber, decidir, crescer, trocar o banco, trocar o nome, e o minuto do endereço guardado. Se der mais que 15, o contrato está prometendo o que o sistema não faz.

Para automatizar a sequência, a AWS tem o **Region switch**, do Application Recovery Controller. Ele executa o plano em ordem, com aprovação de uma pessoa no meio, e roda a partir da região de destino.

## Voltar para casa

A parte esquecida. Depois de uma emergência, São Paulo tem pedidos que a Virgínia não tem, e a Virgínia tem horas de pedidos novos.

1. Espere São Paulo ficar estável por um dia.
2. Salve uma cópia do banco antigo **antes** de ele ser refeito: lá estão os pedidos que não atravessaram.
3. Compare e devolva esses pedidos, um a um, com o número que já tinham.
4. Deixe São Paulo acompanhar como reserva até o atraso sumir.
5. Volte com uma troca **planejada**, sem perda.

Não tenha pressa. A Virgínia está funcionando, e a pressa de voltar já causou a segunda queda de muita gente.

## Desmontar

A ordem importa. Tire primeiro a reserva do banco global, depois o banco global. As proteções contra apagar precisam ser desligadas antes. Confira as chaves de criptografia das duas regiões: apagada a chave, o backup vira ruído.

## O que foi testado

Os comandos foram conferidos com a definição oficial da API. Nenhuma troca de verdade foi executada, e os tempos vêm da documentação. Os **seus** só aparecem no seu ensaio.

Os dois últimos projetos ligam a AWS ao mundo de fora: [arquivos de parceiros](/conceitos/integracao-na-aws-receber-arquivos-de-parceiros) e [o servidor da empresa](/conceitos/integracao-na-aws-conectar-o-servidor-da-empresa-a-aws).

> [!atencao] Guarde o roteiro fora da AWS
>
> Se ele está em uma página que roda em São Paulo, ele cai junto. Deixe uma cópia no celular de quem está de plantão e outra impressa. Parece antiquado, até a noite em que for a única que abre.
