> [!definicao]
>
> Um cluster do Aurora tem várias máquinas, e os **endpoints** são os endereços que levam à máquina certa. Quando a que grava cai, o endereço passa a apontar para outra: é o **failover**. E como o disco é compartilhado, dá para criar um **clone** do banco inteiro em minutos.

> [!analogia] O telefone do plantão
>
> A farmácia do bairro divulga **um** número de plantão. Quem atende muda toda noite, e o cliente não precisa saber. Há outro número, o das **informações**, que cai em qualquer atendente livre. Quem decorou o celular de uma pessoa liga no dia da folga dela e ninguém responde.

```animacao
telefone-do-plantao-aws
```

## Os quatro endereços

| Endereço | Leva a | Use para |
|---|---|---|
| Cluster (*writer*) | máquina que grava agora | gravações e leituras que não podem atrasar |
| Leitura (*reader*) | uma das réplicas, em rodízio | telas, buscas, relatórios leves |
| Personalizado | um grupo que você escolhe | separar o relatório pesado do resto |
| Instância | uma máquina só | investigar um problema nela |

```text Como eles aparecem
cluster    quitanda-loja.cluster-abc123.sa-east-1.rds.amazonaws.com
leitura    quitanda-loja.cluster-ro-abc123.sa-east-1.rds.amazonaws.com
instância  quitanda-loja-1.abc123.sa-east-1.rds.amazonaws.com
```

O `-ro-` é o que distingue: *read only*. A aplicação guarda **dois** endereços, em duas conexões separadas, e cada consulta escolhe uma.

O rodízio acontece **na hora de conectar**, pelo DNS, e não a cada consulta. Um programa que abre dez conexões de uma vez pode cair todo na mesma réplica. Quem usa o [RDS Proxy](/conceitos/rds-proxy) ou renova as conexões a cada poucos minutos não sofre com isso.

## Quando a que grava cai

**Falha às 15h02min10s**

```fluxo
Percebe | o Aurora vê que a máquina não responde
Escolhe | a réplica de menor número de prioridade; no empate, a maior
Promove | ela passa a gravar no mesmo volume
Aponta | o endereço do cluster muda no DNS
Volta | em geral antes de 60 segundos, e muitas vezes de 30
```

A **prioridade** vai de 0 a 15, e zero é a primeira da fila. Ponha zero na réplica do mesmo tamanho da principal e 15 na pequena que só faz relatório. Promover a menor por acidente derruba a loja pela segunda vez.

```ramos
Quantas réplicas você tem?
Uma ou mais, em outra zona -> Uma delas assume em segundos
Nenhuma -> A AWS cria outra máquina, e isso leva minutos
```

A aplicação precisa colaborar. As conexões abertas morrem com erro, e o código deve abrir outra e **repetir** o que não confirmou. Há um detalhe traiçoeiro: depois da troca, uma conexão antiga pode estar presa à máquina que virou leitora, e a gravação volta com esta frase do PostgreSQL:

```text saída
ERROR:  cannot execute INSERT in a read-only transaction
```

Ao ver isso, **descarte a conexão** em vez de tentar de novo nela. Os drivers da AWS para Java, Python e Node.js já fazem essa parte e trocam mais depressa que o DNS.

Ensaie: `aws rds failover-db-cluster --db-cluster-identifier quitanda-loja`.

## Clonar

O Rui quer testar uma mudança com os dados de produção, que somam 800 GB. Copiar tudo levaria horas e dobraria a conta do disco. O clone **aponta** para as mesmas páginas. Só quando um dos lados altera uma página é que nasce a cópia dela.

```bash clonar
aws rds restore-db-cluster-to-point-in-time --restore-type copy-on-write \
  --source-db-cluster-identifier quitanda-loja \
  --db-cluster-identifier quitanda-teste-do-rui --use-latest-restorable-time

aws rds create-db-instance --db-instance-identifier quitanda-teste-do-rui-1 \
  --db-cluster-identifier quitanda-teste-do-rui \
  --engine aurora-postgresql --db-instance-class db.t4g.medium
```

O primeiro comando cria o disco, e o segundo, a máquina. Sem o segundo, não há onde conectar. São para a sua conta.

```text Três dias de teste, com 20 GB alterados
Aurora db.t4g.medium  72 horas  US$     11,02
páginas alteradas         2 GB  US$      0,38
---------------------------------------------
Total do mês                    US$     11,40
```

Os 800 GB originais não cobram de novo. Regras: até **15** clones assim por banco (o seguinte vira cópia completa), e só na mesma região.

## Dados de gente de verdade

O clone traz nomes, endereços e telefones. Antes de abrir para o time, troque por dados falsos com um script, restrinja quem entra e **marque a data de apagar**. Um teste esquecido cobra a máquina todo mês e guarda dados pessoais sem motivo, o que a LGPD não perdoa.

> [!atencao] O endereço da instância na configuração
>
> Alguém copiou `quitanda-loja-1…` porque foi o primeiro que apareceu na tela. Funciona por meses. No dia do failover, essa máquina vira leitora, e a loja para de gravar **com o banco saudável**. Procure no código por endereços sem `cluster`.
