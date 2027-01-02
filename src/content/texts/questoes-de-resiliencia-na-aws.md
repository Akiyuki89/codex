> [!definicao]
>
> **Resiliência** é aguentar a falha e seguir. Nas questões, dois números mandam: quanto tempo o sistema pode ficar **parado** (RTO) e quanto dado pode ser **perdido** (RPO). Ache os dois antes de olhar as opções.

> [!analogia] O estepe, o guincho e o segundo carro
>
> Quem vai à padaria anda com **estepe**. Quem viaja pela serra contrata **guincho**. A ambulância do hospital tem **outra ambulância** pronta. Dar um segundo carro a quem vai à padaria é desperdício. Mandar a ambulância esperar o guincho é tragédia.

```animacao
estepe-guincho-e-ambulancia-aws
```

## 1. Uma zona caiu

Um site roda em quatro instâncias, todas na mesma zona, atrás de um balanceador. Como sobreviver à perda de uma zona, **sem queda de capacidade**?

- **A.** Duas instâncias em cada uma de duas zonas
- **B.** Quatro instâncias em cada uma de duas zonas
- **C.** Oito instâncias na mesma zona
- **D.** Quatro instâncias maiores na mesma zona

> [!resposta] Resposta: B
> Se uma zona cair, sobram quatro. A letra A continua no ar com **metade** da capacidade. Com três zonas, duas em cada já bastariam: seis no total. C e D caem inteiras.

## 2. O pico que derruba o banco

Uma loja recebe milhares de pedidos em um minuto. O banco não aguenta gravar tudo, e alguns pedidos se perdem. Atrasar alguns segundos é aceitável.

- **A.** Aumentar a instância do banco antes de cada pico
- **B.** Colocar os pedidos em uma fila SQS e gravar no ritmo do banco
- **C.** Criar uma réplica de leitura
- **D.** Guardar os pedidos na memória da aplicação

> [!resposta] Resposta: B
> A fila segura o pico e não perde. "Atrasar é aceitável" é a permissão para usá-la. A réplica não ajuda a gravar. A memória some quando a cópia morre.

## 3. Os dois números

A empresa aceita ficar parada por **4 horas** e perder no máximo **15 minutos** de dados, se a região cair. Quer gastar pouco.

- **A.** Backup diário, restaurado em outra região
- **B.** Banco replicado na outra região, e o resto criado por código na hora
- **C.** Sistema completo e ligado nas duas regiões, atendendo ao mesmo tempo
- **D.** Multi-AZ

> [!resposta] Resposta: B
> É a **chama-piloto**: o dado está lá, com pouco atraso, e quatro horas dão tempo de ligar o resto. A A perde até um dia. A C atende, e custa o dobro. A D protege de zona, e não de região.

## 4. Trabalhos pela metade

Instâncias leem trabalhos de uma fila SQS. Quando uma é desligada no meio, o trabalho volta e é refeito. Mas às vezes **dois** processam o mesmo, sem nenhum desligamento. Cada trabalho leva cerca de 4 minutos, e a fila tem o tempo de invisibilidade padrão, de 30 segundos.

- **A.** Aumentar o tempo de invisibilidade para mais que a duração do trabalho
- **B.** Diminuir o tempo de espera da leitura
- **C.** Criar uma segunda fila
- **D.** Apagar a mensagem assim que for lida

> [!resposta] Resposta: A
> Depois de 30 segundos, a mensagem reaparece, e outro a pega. A D resolve a repetição e perde o trabalho se a instância cair. Some a isso reconhecer pedidos repetidos, porque a entrega dobrada ainda pode acontecer.

## 5. O site de reserva

O site principal está atrás de um balanceador. Se ele falhar, as pessoas devem ver uma página de aviso, sem ninguém mexer em nada.

- **A.** Registro do Route 53 com troca automática e checagem de saúde, para um site no S3 com CloudFront
- **B.** Trocar o registro à mão quando o alarme tocar
- **C.** Registro com pesos iguais para os dois
- **D.** Diminuir o tempo de vida do registro

> [!resposta] Resposta: A
> "Sem ninguém mexer" elimina a B. Com pesos iguais, metade das pessoas veria o aviso em um dia normal. A D ajuda a troca a ser notada, e não faz a troca.

## 6. A instância que não volta

Uma instância única, com um sistema que não aceita cópias, precisa voltar sozinha se o **computador físico** falhar, com o mesmo disco e o mesmo endereço.

- **A.** Auto Scaling com mínimo de dois
- **B.** Recuperação automática da instância
- **C.** Snapshot diário
- **D.** Placement group

> [!resposta] Resposta: B
> A recuperação liga a mesma instância em outro computador, com o mesmo número, endereço e volumes do EBS. "Não aceita cópias" elimina a A. A C exige restaurar à mão, e perde dados.

## 7. Provar que funciona

A empresa faz backup há dois anos. O auditor pede uma prova de que ele serve.

- **A.** A tela que mostra os backups com sucesso
- **B.** O contrato com a AWS
- **C.** Um teste de restauração periódico, com o tempo medido e os dados conferidos
- **D.** Aumentar a retenção para dez anos

> [!resposta] Resposta: C
> Só a restauração prova a restauração. O AWS Backup tem um plano de testes automático. A letra A prova que o arquivo existe.

## A conta que ajuda a decidir

```py quanto.py
PERDA_HORA = 800                                    # dólares por hora parada, suposto
QUEDAS = 0.2                                        # uma queda de região a cada cinco anos, suposto
for nome, horas, mes in (("backup e restauração", 24, 40), ("chama-piloto", 4, 220), ("reserva morna", 0.5, 700), ("as duas ligadas", 0.05, 1900)):
    print(f"{nome:<22} parado {horas:>5} h   perda por ano {PERDA_HORA * horas * QUEDAS:>6.0f}   custo por ano {mes * 12:>6}   soma {PERDA_HORA * horas * QUEDAS + mes * 12:>6.0f}")
```

```text números supostos, para mostrar o raciocínio
backup e restauração   parado    24 h   perda por ano   3840   custo por ano    480   soma   4320
chama-piloto           parado     4 h   perda por ano    640   custo por ano   2640   soma   3280
reserva morna          parado   0.5 h   perda por ano     80   custo por ano   8400   soma   8480
as duas ligadas        parado  0.05 h   perda por ano      8   custo por ano  22800   soma  22808
```

Olhe a última coluna: com esses números, a chama-piloto vence. Se a hora parada custasse dez vezes menos, venceria o backup. Com cem vezes mais, a reserva morna. É por isso que o enunciado sempre traz a pista do **negócio**.

> [!atencao] Backup não deixa no ar, réplica não traz de volta
>
> São as duas confusões que mais derrubam. O backup volta no **tempo**, e demora. A réplica assume **rápido**, e copia também o erro. Sistema sério tem os dois, e a questão costuma pedir só um.
