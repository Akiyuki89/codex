> [!definicao]
>
> As **regras de engajamento** são o combinado sobre **como** o teste acontece: o que é proibido, em que horário, como se comunica, quando se interrompe. O **contato de emergência** é a pessoa que atende durante todo o período e tem poder para parar.

> [!analogia] O paintball com apito
>
> Antes de entrar no campo: máscara sempre, distância mínima, nada na mata do lado. Um apito longo e todos abaixam a arma, sem “só mais um”. A regra do apito é a que ninguém espera usar, e a única que se testa duas vezes antes de começar.

```animacao
apito-do-paintball
```

## Uma página basta

```text regras.txt
PODE        usar as contas de teste; provar uma falha com o mínimo necessário
PEDE ANTES  qualquer coisa que altere dado ou reinicie serviço
NUNCA       derrubar; abrir dado pessoal; contas e celulares pessoais;
            instalar algo que continue depois do teste
HORÁRIO     8h às 18h; varredura pesada só terça e quinta, 14h às 16h
ORIGEM      todas as ações saem de 10.66.9.5
AVISO GRAVE por telefone, em até 1 hora, a qualquer momento
PARE        palavra "guarda-chuva", por telefone ou mensagem, de Eva ou Marta
CONTATOS    Eva (81) 0000-0001 | Marta (81) 0000-0002 | reserva: Rui
```

Três detalhes que fazem diferença:

- **ORIGEM fixa.** Permite à defesa reconhecer o teste em segundos.
- **Um reserva.** Eva vai ao dentista.
- **A palavra** é comum o bastante para ser lembrada e estranha o bastante para não aparecer por acaso.

## “Somos nós ou é outra pessoa?”

Esta é a pergunta que ninguém quer responder no improviso. Se o plantão vê algo e supõe “deve ser o teste”, um ataque de verdade passa de graça. Por isso quem testa mantém um **diário**, e as duas listas se cruzam:

```text diario.csv
inicio,fim,origem,alvo,acao
14:00,14:35,10.66.9.5,10.66.0.25,varredura de portas
15:10,15:20,10.66.9.5,10.66.0.25,tentativa com conta de teste
```

```text alertas.csv
hora,origem,alvo,regra
14:12,10.66.9.5,10.66.0.25,muitas portas em pouco tempo
15:14,10.66.9.5,10.66.0.25,entrada fora do costume
15:16,10.66.0.31,10.66.0.25,entrada fora do costume
16:40,10.66.9.5,10.66.0.40,muitas portas em pouco tempo
```

```py cruzar.py
import csv

diario = list(csv.DictReader(open("diario.csv")))
for a in csv.DictReader(open("alertas.csv")):
    da_origem = [d for d in diario if d["origem"] == a["origem"]]
    par = [d for d in da_origem if d["alvo"] == a["alvo"] and d["inicio"] <= a["hora"] <= d["fim"]]
    if par:
        v = f"do teste ({par[0]['acao']})"
    elif da_origem:
        v = "origem do teste, mas SEM registro: ligue para quem testa"
    else:
        v = "NÃO é do teste: trate como incidente"
    print(f"{a['hora']} {a['origem']:<11} {v}")
```

O resultado:

```text saída
14:12 10.66.9.5   do teste (varredura de portas)
15:14 10.66.9.5   do teste (tentativa com conta de teste)
15:16 10.66.0.31  NÃO é do teste: trate como incidente
16:40 10.66.9.5   origem do teste, mas SEM registro: ligue para quem testa
```

A terceira linha é a que justifica tudo. Alguém agiu às 15:16, no meio do teste, e era fácil confundir. A quarta pode ser anotação esquecida ou erro de alvo, e as duas merecem um telefonema.

Quem cruza é o grupo de controle, para o plantão continuar sem saber do exercício.

## Quando parar tudo

- [ ] Sinal de **outro invasor**. O teste vira [incidente](/conceitos/confirmar-um-incidente), e o diário vira prova.
- [ ] Dado pessoal real apareceu.
- [ ] Um serviço ficou lento ou caiu, mesmo que “não tenha sido a gente”.
- [ ] Algo fora do escopo foi tocado. Pare, conte, anote.
- [ ] A palavra foi dita. Sem perguntar por quê.

## Ensaie o telefone

Na véspera, ligue para os três números. Peça que alguém diga a palavra e meça quanto tempo até tudo parar. Descobrir que o celular fica no silencioso à noite é um ótimo achado, e custa zero.

> [!nao] Números inventados
>
> O diário e os alertas foram escritos para o exemplo. O programa de cruzamento rodou sobre eles.

> [!atencao] Anote antes de agir
>
> Primeiro a linha no diário, depois a ação. Ao contrário, você esquece, sempre na vez que importava.

## Fontes

- [NIST SP 800-115: regras de engajamento](https://csrc.nist.gov/pubs/sp/800/115/final)
- [PTES: antes do contrato](https://pentest-standard.readthedocs.io/en/latest/preengagement_interactions.html)
