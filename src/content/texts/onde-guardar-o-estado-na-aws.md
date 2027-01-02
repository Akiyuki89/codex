> [!definicao]
>
> **Estado** é o que o programa lembra entre uma chamada e outra: quem está logado, o que há no carrinho, a foto enviada, o saldo. Na nuvem, as cópias do programa nascem e morrem o dia todo. Se o estado mora **dentro** de uma delas, ele morre junto.

> [!analogia] O balcão de hotel
>
> O recepcionista que anota tudo **na cabeça** é ótimo, até trocar o turno. No hotel bem montado, tudo está no **livro** do balcão. Qualquer recepcionista atende qualquer hóspede, e pode ir embora no meio da conversa. O livro fica.

```animacao
livro-do-balcao-aws
```

## O sintoma

O sistema funciona com uma cópia. Ao subir a segunda, aparecem defeitos estranhos: a pessoa é deslogada de vez em quando, a foto "às vezes" não abre, a contagem volta atrás. Cada cópia tem a própria memória, e o balanceador manda a pessoa ora para uma, ora para outra.

Fixar cada pessoa em uma cópia esconde o problema até a próxima publicação.

## O lugar de cada coisa

| O que é | Onde | Por quê |
|---|---|---|
| Pedido, pagamento, cadastro | RDS, Aurora ou DynamoDB | não pode sumir nunca |
| Sessão de login | token assinado no navegador, ou DynamoDB com prazo | qualquer cópia consegue conferir |
| Foto, nota fiscal, planilha | S3 | barato, e aguenta qualquer tamanho |
| Resultado demorado de calcular | ElastiCache | se sumir, calcula de novo |
| Trabalho por fazer | SQS | espera alguém ficar livre |
| Em que passo está o processo | Step Functions | sabe onde parou |
| Configuração | Parameter Store ou AppConfig | muda sem publicar |
| Senha e chave | Secrets Manager | trocada sem mexer no código |
| Arquivo temporário do cálculo | disco da própria cópia | pode morrer com ela |

## A pergunta que decide

```ramos
O que acontece se isto sumir?
Se sumir agora, alguém perde dinheiro ou confiança? -> banco, com cópia e backup
Se sumir, dá para calcular de novo? -> cache
Se sumir, a pessoa só faz login outra vez? -> cache, ou tabela com prazo
Se sumir, ninguém nota? -> disco local ou memória
```

Cache **não** é banco. Quem usa o Valkey como único lugar de um carrinho vai perdê-lo um dia, em uma manutenção. Se o carrinho importa, ele mora no DynamoDB, e o cache só o deixa mais rápido.

## A prova: mate uma cópia

```py prova.py
import random

def simular(onde, copias=3, chamadas=9000, mortes=(3000, 6000)):
    """Cada pessoa soma 1 por chamada. No fim, quantas somas se perderam?"""
    sorte, fora = random.Random(1), 0
    memoria = [0] * copias
    for n in range(chamadas):
        if n in mortes:
            memoria[sorte.randrange(copias)] = 0   # a cópia foi trocada por uma nova
        if onde == "memória":
            memoria[sorte.randrange(copias)] += 1  # o balanceador escolhe
        else:
            fora += 1
    return chamadas - (sum(memoria) if onde == "memória" else fora)

for onde in ("memória", "banco"):
    print(f"contagem na {onde}:".ljust(22) if onde == "memória" else f"contagem no {onde}:".ljust(22), simular(onde), "perdidas")
```

```text simulação: três cópias, duas trocas
contagem na memória:   2968 perdidas
contagem no banco:     0 perdidas
```

E isso sem contar que, a qualquer momento, cada cópia responde um número diferente.

Faça o mesmo de verdade, em teste: encerre uma cópia durante o uso. Se ninguém percebe, o estado está no lugar certo.

## O disco do contêiner

No Fargate e na Lambda existe um disco, e ele serve para rascunho: abrir um zip, montar um PDF. Duas regras:

- mande o resultado para o S3 **antes** de responder "pronto";
- não conte com o arquivo na chamada seguinte.

Se várias cópias precisam mesmo da mesma pasta, há o [EFS](/conceitos/efs-um-disco-para-varios-servidores). Ele custa bem mais que o S3, e é uma ponte para programas antigos, e não o destino.

## O estado que ninguém vê

- o **agendamento** que roda dentro do programa: com três cópias, roda três vezes;
- o **contador** em memória do limite de chamadas: cada cópia tem o seu;
- a **conexão aberta** do chat: quem caiu precisa reencontrar a conversa;
- a **lista de tarefas** em memória: a publicação das 15h apaga o que estava na fila.

Cada um desses tem um lugar fora: agendador, cache, tabela e fila.

> [!atencao] Guardar o estado no cliente exige desconfiança
>
> O navegador pode devolver o carrinho com o preço trocado. O que vem dele é um **pedido**, e não um fato. Guarde lá só o que for assinado, e confira preço e dono no servidor.
