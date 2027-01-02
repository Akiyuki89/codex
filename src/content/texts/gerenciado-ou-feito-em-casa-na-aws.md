> [!definicao]
>
> Um serviço **gerenciado** é aquele em que a AWS cuida da máquina, das cópias e das correções. Custa mais que alugar a máquina e instalar por conta própria. A dúvida é se a diferença paga o trabalho que você deixa de ter.

> [!analogia] Lavar a roupa
>
> A máquina de lavar em casa sai mais barata por quilo que a **lavanderia**. Isso vale se você já tem a máquina, o espaço e o sábado livre. Um hotel com mil lençóis por dia monta a própria. Quem lava duas camisas por semana e passa o sábado esperando está economizando o dinheiro errado.

```animacao
lavanderia-ou-maquina-aws
```

## A diferença na fatura

O mesmo PostgreSQL, com duas cópias em zonas diferentes e 100 GB:

```text RDS, com réplica automática em outra zona
RDS PostgreSQL db.t4g.medium Multi-AZ  730 horas  US$    200,75
RDS, disco gp3 Multi-AZ                   100 GB  US$     43,80
---------------------------------------------------------------
Total do mês                                      US$    244,55
```

```text duas máquinas EC2, com o banco instalado por você
EC2 t4g.medium   1.460 horas  US$     78,26
Disco EBS gp3         200 GB  US$     30,40
Snapshot do EBS       100 GB  US$      6,80
-------------------------------------------
Total do mês                  US$    115,46
```

Olhando só isso, o feito em casa ganha. Preços de São Paulo, em janeiro de 2027.

## A linha que falta

```py total.py
RDS, CASA, HORA = 244.55, 115.46, 30          # dólares por mês; hora de trabalho, suposta
TAREFAS = {                                    # horas por mês, em média, supostas
    "correções do sistema e do banco": 2.0,
    "conferir o backup e testar a volta": 1.5,
    "ajustar e ensaiar a troca de cópia": 1.5,
    "atualização de versão (diluída)": 1.0,
    "uma noite ruim por ano (diluída)": 1.0,
}
for t, h in TAREFAS.items():
    print(f"{t:<38}{h:>5.1f} h".replace(".", ","))
horas = sum(TAREFAS.values())
print(f"\nfeito em casa: {CASA:.0f} + {horas:.0f} h x {HORA} = US$ {CASA + horas * HORA:.0f}")
print(f"gerenciado:    US$ {RDS:.0f}")
print(f"empate: {(RDS - CASA) / HORA:.1f} horas por mês".replace(".", ","))
```

```text com horas supostas; troque pelas suas
correções do sistema e do banco         2,0 h
conferir o backup e testar a volta      1,5 h
ajustar e ensaiar a troca de cópia      1,5 h
atualização de versão (diluída)         1,0 h
uma noite ruim por ano (diluída)        1,0 h

feito em casa: 115 + 7 h x 30 = US$ 325
gerenciado:    US$ 245
empate: 4,3 horas por mês
```

O empate fica em pouco mais de quatro horas por mês. As horas do exemplo são suposição minha, e o método é o que importa: **liste as tarefas** e pergunte quem as faz hoje. A resposta mais comum é "ninguém", e isso não quer dizer que custam zero. Quer dizer que o backup nunca foi testado.

## O que costuma ser esquecido

- aplicar correção de segurança **na semana** em que ela sai;
- trocar de cópia às 4 da manhã, sem perder dados;
- voltar o banco para 14h32 de ontem;
- alguém de férias ser o único que sabe como funciona.

## Quando o feito em casa vence

```ramos
Qual é o seu motivo?
Centenas de máquinas iguais, e um time dedicado -> a diferença vira milhões
Uma extensão ou versão que o serviço não oferece -> não há escolha
Ele é o seu produto -> quem vende banco de dados não terceiriza o banco
É um ambiente de estudo -> faça em casa, para aprender
"É mais barato" -> refaça a conta com as horas
```

## Graus de gerenciado

Não são dois extremos. Há uma escada, e cada degrau tira um trabalho e um pouco de liberdade:

| Degrau | Exemplo com PostgreSQL | Você ainda cuida de |
|---|---|---|
| Máquina | EC2 | tudo |
| Gerenciado | RDS | tamanho, versão, consultas |
| Elástico | Aurora Serverless | consultas, e um teto de gasto |
| Sem servidor | Aurora DSQL | consultas, dentro do que ele aceita |

Suba um degrau quando o trabalho daquele nível aparecer toda semana.

## A pergunta que resume

"Se fizermos isso muito bem, algum cliente **nota**?" Ninguém escolhe a quitanda da Jandira porque o banco dela foi configurado à mão. Escolhe porque a cesta chega às 9h. O tempo do time é o recurso mais caro da conta, e ele não aparece na fatura da AWS.

> [!atencao] Gerenciado não quer dizer sem dono
>
> O RDS faz backup, e quem decide guardar 7 ou 35 dias é você. Ele atualiza a versão menor, e quem testa a aplicação é você. A parte que continua sua precisa de um nome ao lado, ou ninguém vai fazê-la.
