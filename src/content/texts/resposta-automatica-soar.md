> [!definicao]
>
> **SOAR** é a automação de passos de resposta: juntar informações, perguntar à pessoa, abrir o chamado, encerrar sessões. O nome vem de *Security Orchestration, Automation and Response*.

> [!analogia] A porta automática do mercado
>
> A **porta do mercado** abre sozinha, e ninguém sente falta do porteiro. Ela tem um **sensor**: se alguém está no meio, **não fecha**. Tem um **botão vermelho** de parar. E, se abre e fecha feito louca, **desliga** e chama o técnico. Porta automática sem sensor machuca gente. Ninguém pensou em automatizar o **caixa** que decide se o cliente é ladrão.

```animacao
porta-automatica-cy
```

## Três degraus

| Degrau | Exemplo | Se errar |
| --- | --- | --- |
| **Juntar** | Quem é a conta, de onde costuma entrar, o que mais aconteceu | Nada |
| **Perguntar** | “Foi você que entrou de Lisboa às 22h07?” | Um incômodo |
| **Agir** | Encerrar sessões, isolar a máquina | Alguém para de trabalhar |

O primeiro costuma economizar mais tempo do que o último. Uma pessoa leva dez minutos para reunir o que o programa traz em dois segundos.

## Um robô prudente

Este só **decide** e escreve, sem agir:

```py soar.py
import json
import sys

NUNCA = {"emergencia", "backup"}   # contas que só gente pode bloquear
LIMITE = 3                         # mais que isto por hora: para e chama alguém
feitos = 0


def decidir(alerta):
    if alerta["conta"] in NUNCA:
        return "CHAMAR", "conta protegida"
    if feitos >= LIMITE:
        return "CHAMAR", "bloqueios demais em uma hora"
    if alerta["sinais"] >= 3:
        return "BLOQUEAR", "encerrar sessões, avisar por telefone"
    if alerta["sinais"] == 2:
        return "PERGUNTAR", "mensagem à pessoa: foi você?"
    return "ANOTAR", "juntar contexto e pôr na fila"


for linha in sys.stdin:
    a = json.loads(linha)
    acao, motivo = decidir(a)
    feitos += acao == "BLOQUEAR"
    print(f"{acao:9} {a['conta']:11} {motivo}")
```

Oito alertas depois:

```text saída
ANOTAR    rui         juntar contexto e pôr na fila
PERGUNTAR lia         mensagem à pessoa: foi você?
BLOQUEAR  ana         encerrar sessões, avisar por telefone
CHAMAR    emergencia  conta protegida
BLOQUEAR  aluno001    encerrar sessões, avisar por telefone
BLOQUEAR  aluno002    encerrar sessões, avisar por telefone
CHAMAR    aluno003    bloqueios demais em uma hora
CHAMAR    aluno004    bloqueios demais em uma hora
```

Dois freios agiram. A conta de **emergência** não foi bloqueada: se fosse, ninguém entraria para consertar. E, depois do terceiro bloqueio, o robô **parou**. Talvez seja um ataque enorme. Talvez a regra tenha enlouquecido. Nos dois casos, quem decide é uma pessoa.

## Quando automatizar a ação

**Quatro perguntas**

```fluxo
O alerta acerta quase sempre?
Dá para desfazer em um minuto?
Esperar dez minutos custa caro?
Sei quem fica parado se estiver errado?
```

Quatro “sim”, automatize. Um “não”, deixe o robô **preparar** e uma pessoa apertar o botão.

| Automatize | Deixe com gente |
| --- | --- |
| Encerrar sessões da conta | Apagar a conta |
| Isolar um notebook | Isolar o servidor da matrícula |
| Pôr o e-mail em quarentena | Responder ao remetente |
| Bloquear um endereço por uma hora | Bloquear um país |

## A estreia

- [ ] Um mês em **modo de ensaio**: escreve o que faria, como o nosso
- [ ] Comparei com o que as pessoas fizeram de verdade
- [ ] Há um interruptor que qualquer plantonista conhece
- [ ] Toda ação grava quem, o quê, por quê e **como desfazer**
- [ ] Ninguém precisa do SOAR para resolver na mão, se ele cair

> [!nao] Automatizar um processo que ninguém entende
>
> Se duas pessoas resolvem o mesmo alerta de dois jeitos, o programa vai repetir um deles, em velocidade. Escreva o [playbook](/conceitos/runbooks-e-playbooks-de-seguranca), use por um mês e só então automatize.

> [!atencao] O robô tem as chaves de tudo
>
> Ele bloqueia contas, isola máquinas e lê e-mails. É um alvo de primeira. Dê uma permissão **por ação**, guarde os segredos em um cofre e vigie a conta dele com mais cuidado do que as outras. E alguém pode provocar bloqueios **de propósito**, para tirar a equipe do ar.
