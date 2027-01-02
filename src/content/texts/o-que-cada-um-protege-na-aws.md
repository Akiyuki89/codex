> [!definicao]
>
> **Alta disponibilidade** é voltar rápido quando uma peça quebra. **Tolerância a falhas** é continuar funcionando sem ninguém notar. **Recuperação de desastre** (em inglês *disaster recovery*, DR) é ter um plano para quando se perde muito de uma vez: uma região inteira, ou todos os dados por causa de um comando errado.

> [!analogia] O estepe, os dois motores e o seguro
>
> Furou o pneu da van: você encosta, põe o **estepe** e segue em vinte minutos. No avião, um motor para e o **outro motor** já estava girando: o passageiro continua dormindo. Se a van pega fogo, nem estepe nem motor ajudam. Aí vale o **seguro**, e a lista do que havia dentro. Ninguém troca um pelo outro.

```animacao
estepe-motor-e-seguro-aws
```

## Contra o quê cada um serve

| Proteção | A pergunta | Exemplo na AWS | O que o cliente vê |
|---|---|---|---|
| Alta disponibilidade | e se uma máquina morrer? | [RDS Multi-AZ](/conceitos/multi-az-e-replicas-de-leitura-no-rds): a reserva assume | um ou dois minutos de erro |
| Tolerância a falhas | e se ninguém puder notar? | três servidores em três zonas, com folga; o [S3](/conceitos/como-o-s3-guarda-11-noves-de-durabilidade) | nada |
| Recuperação de desastre | e se sumir tudo? | cópias em outra região e outra conta, com roteiro | de minutos a um dia, conforme o que você pagou |

## O tamanho do estrago

Antes de escolher, pense no **raio de alcance**: o que uma falha leva junto.

**Do menor para o maior**

```fluxo
Um processo | o programa travou; outro servidor atende
Uma máquina | o grupo de escala repõe
Uma zona (AZ) | as outras duas zonas seguram, se tiverem folga
Uma região | só uma cópia em outra região ajuda
A conta inteira | chave vazada, alguém apagou tudo; só uma cópia em OUTRA conta ajuda
```

As quedas mais comuns não estão nessa lista. São **mudanças feitas por gente**: uma publicação ruim, uma regra de rede apagada, um `DELETE` sem `WHERE`. Contra elas, ter três zonas não muda nada, porque o erro chega às três ao mesmo tempo.

## Réplica não é backup

Uma prova curta, com um banco de verdade no computador. A réplica copia tudo o que o principal faz. O backup é uma foto da noite anterior.

```py replica.py
import sqlite3

def banco(): 
    b = sqlite3.connect(":memory:"); b.execute("CREATE TABLE pedido (id INTEGER, total REAL)"); return b

principal, replica = banco(), banco()
def grava(sql, *v):                       # tudo o que o principal faz, a réplica repete
    for b in (principal, replica): b.execute(sql, v); b.commit()

for i in range(1, 1001): grava("INSERT INTO pedido VALUES (?, ?)", i, 39.9)
backup = banco(); principal.backup(backup)          # a foto da noite

for i in range(1001, 1051): grava("INSERT INTO pedido VALUES (?, ?)", i, 39.9)
grava("DELETE FROM pedido")                         # faltou o WHERE

for nome, b in (("principal", principal), ("réplica", replica), ("backup da noite", backup)):
    print(f"{nome:16}", b.execute("SELECT count(*) FROM pedido").fetchone()[0], "pedidos")
```

O resultado:

```text saída
principal        0 pedidos
réplica          0 pedidos
backup da noite  1000 pedidos
```

A réplica ficou vazia junto com o principal. O backup salvou 1.000 pedidos e perdeu os 50 da manhã. Essa perda tem nome, [RPO](/conceitos/quanto-tempo-parado-e-quanto-dado-perdido-na-aws), e dá para diminuí-la.

## O que você já ganha pronto

Alguns serviços já nascem espalhados por várias zonas, sem configurar nada: S3, DynamoDB, SQS, SNS, Lambda, API Gateway e o armazenamento do Aurora. Outros **moram em uma zona**, e o trabalho é seu: EC2, volume EBS, banco RDS sem Multi-AZ, NAT Gateway comum.

Um sistema todo feito com os do primeiro grupo já aguenta a queda de uma zona. Nenhum dos dois grupos desfaz o `DELETE`.

## Por onde começar

```ramos
O que proteger primeiro?
Você só tem um banco, sem cópia nenhuma -> backup automático hoje, e um teste de restauração esta semana
Tem backup, e tudo roda em um servidor -> dois servidores em duas zonas, com balanceador
Já está em três zonas -> cópia do backup em outra conta
Tem tudo isso, e uma hora parada custa caro -> segunda região
```

A ordem importa. Gente demais paga a segunda região antes de testar a primeira restauração.

> [!atencao] "Estamos em Multi-AZ, então temos backup"
>
> A frase aparece em toda empresa. Multi-AZ protege da máquina que queima. Ele não protege do comando errado, do programa com defeito que grava lixo por três dias nem de alguém com a senha. Essas coisas só voltam de uma cópia **antiga e separada**.
