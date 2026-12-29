> [!definicao]
>
> **Threat hunting** é a busca **ativa** por sinais de invasão que nenhum alerta apontou. Parte de uma **hipótese**: “se alguém estivesse aqui, eu veria isto”.

> [!analogia] Os ninhos de vespa
>
> Ninguém foi picado ainda. Mesmo assim, antes do verão, o avô dá uma volta com a lanterna. Ele não olha a casa **inteira**. Pensa: “vespa gosta de canto **quente e parado**”. Vai ao beiral, ao galpão, à churrasqueira. Às vezes acha. Às vezes não, mas nota uma **telha solta** e já conserta. No ano seguinte, ele põe uma **tela** ali, e não precisa mais olhar.

```animacao
ninhos-de-vespa-cy
```

## Esperar ou procurar

| | Monitorar | Caçar |
| --- | --- | --- |
| Começa com | Um alerta | Uma **pergunta** |
| Quem faz | Regra, e depois uma pessoa | Uma pessoa, com método |
| Pega | O que já sabemos descrever | O que **ainda** não |
| Termina em | Caso fechado | Regra nova |

A caça alimenta o monitoramento. O que se acha à mão vira alerta, e a pessoa segue para a próxima pergunta.

## Uma caça inteira, em uma folha

O portal é fictício:

```text caca-007.md
HIPÓTESE   Alguém criou um jeito de voltar ao servidor, por tarefa agendada
POR QUÊ    É comum (T1053), e não temos regra para isso
ONDE       Tarefas do cron e temporizadores, em 6 servidores
NORMAL     Backup, renovação de certificado, limpeza. Todos do ansible
PROCURO    Tarefa que não veio do ansible, ou criada fora das terças

ACHEI      5 servidores iguais. Em "portal", uma tarefa a mais:
           relatorio.sh, de 2023, do Leo. Ninguém usa há 2 anos
INVASOR?   Não
MUDOU      Tarefa removida. Regra: tarefa nova fora do ansible
           Faltava log de cron em 2 servidores: ligado
TEMPO      1h40
```

Não havia invasor. E o resultado foi ótimo: uma tarefa esquecida a menos, uma regra a mais e um ponto cego fechado.

## De onde vêm as perguntas

- **De um relatório:** “este grupo cria regras de e-mail. E aqui?”
- **Do [ATT&CK](/conceitos/mitre-attack):** uma técnica marcada como “não vejo”
- **Da diferença:** oito servidores iguais, e um com algo a mais
- **Do raro:** o programa que roda em **uma** máquina entre trezentas
- **Da conversa:** “engraçado, meu computador ficou lento na sexta”

O raro é um truque excelente. Conte em quantas máquinas cada coisa aparece e leia a lista **de trás para a frente**.

## O ciclo

**Duas horas, com hora para acabar**

```fluxo
Escreva a hipótese
Confira: temos o registro?
Descreva o normal
Procure a diferença
Explique cada achado
Deixe algo pronto: regra, conserto, registro
```

O segundo passo derruba muitas caças. “Não temos esse log” já é um **resultado**: agora você sabe o que ligar.

- [ ] A hipótese cabe em uma frase e pode estar **errada**
- [ ] Marquei o tempo antes de começar
- [ ] Guardei as buscas usadas, para repetir em seis meses
- [ ] Se achar algo real, sei parar e chamar a [resposta](/conceitos/resposta-a-incidentes)

O módulo de Caça e inteligência, adiante, traz caças completas.

> [!nao] Sair olhando “qualquer coisa estranha”
>
> Sem pergunta, tudo parece estranho. A tarde acaba, e você não sabe dizer o que foi verificado. Uma hipótese pequena vale mais do que uma varredura vaga.

> [!atencao] Achou de verdade? Não mexa sozinho
>
> O impulso é apagar o arquivo na hora. Isso destrói evidência e avisa o invasor. Pare, anote e chame a equipe.
