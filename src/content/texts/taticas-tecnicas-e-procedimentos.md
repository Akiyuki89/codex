> [!definicao]
>
> **TTP** descreve **como** alguém age. **Tática** é o objetivo do momento. **Técnica** é o jeito de alcançá-lo. **Procedimento** é a execução concreta, com os detalhes daquela vez.

> [!analogia] A barraca de pastel
>
> O **objetivo** da dona Cida é encher a barraca: essa é a tática. O **jeito** é dar uma provinha: técnica. O **detalhe** é o pedacinho de queijo, no palito, às nove horas, na esquina da farmácia: procedimento. Amanhã ela troca o queijo por carne e muda de esquina. A provinha **continua**. Quem quer reconhecer a dona Cida não procura o palito. Procura alguém oferecendo provinha.

```animacao
barraca-de-pastel-cy
```

## Os três níveis, em um caso

| Nível | Pergunta | No portal da escola |
| --- | --- | --- |
| **Tática** | O que ele quer agora? | Continuar com acesso |
| **Técnica** | Por qual caminho? | Tarefa agendada ([T1053](https://attack.mitre.org/techniques/T1053/)) |
| **Procedimento** | Como foi, exatamente? | Arquivo `atualiza` em `/etc/cron.d`, a cada 10 minutos, com a conta do site |

Um ataque inteiro é uma sequência desses trios. As [táticas do ATT&CK](/conceitos/mitre-attack) são as colunas; as técnicas, os cartões dentro delas.

## Onde colocar a defesa

| Mirando em | A regra diz | Dura |
| --- | --- | --- |
| Procedimento | “Arquivo chamado `atualiza`” | Até ele trocar o nome |
| **Técnica** | “Tarefa nova que não veio da automação” | Anos |
| Tática | “Alguém quer continuar com acesso” | Para sempre, e não detecta nada |

O meio é o ponto certo: geral o bastante para sobreviver à troca de detalhes, e concreto o bastante para virar busca.

## Escrever para outra pessoa usar

**Fraco:** “O grupo usa persistência avançada.”

**Bom:** “Depois de entrar com a senha de um fornecedor, **criou** uma tarefa agendada com a conta do servidor web. Ela rodava a cada dez minutos.”

A segunda frase tem **quem**, **verbo**, **objeto** e **detalhe**. Dá para procurar amanhã.

```text comportamento.md
FASE       Persistência (TA0003)
TÉCNICA    Tarefa agendada: cron (T1053.003)
O QUE FEZ  Criou arquivo em /etc/cron.d, dono root,
           que roda como www-data a cada 10 minutos
VISTO EM   portal, 28/12, 22h20
RASTRO     auditd: escrita em /etc/cron.d. cron: execução
DEFESA     Conta do site sem permissão de agendar
           Alerta de escrita fora do ansible
CONFIANÇA  Alta: vimos o arquivo e o registro
```

## De comportamento a trabalho

**Um relatório vira tarefa**

```fluxo
Separe as frases com verbo
Dê a cada uma a técnica
Pergunte: nós veríamos isto?
Não veríamos? É a próxima da fila
```

Duas técnicas aparecem em muitos incidentes: **usar conta válida** e **usar as ferramentas que já estão na máquina**. Se a sua defesa cobre essas duas, já atrapalha muita gente diferente.

- [ ] Nossos relatos separam objetivo, jeito e detalhe
- [ ] Cada código do ATT&CK vem com uma frase que o explica
- [ ] As detecções miram o jeito, e o detalhe entra como exemplo
- [ ] Sabemos as dez técnicas mais prováveis **para nós**

> [!nao] Colar códigos sem frase
>
> “T1053, T1078, T1021” parece completo e não ajuda ninguém. Dali não dá para saber o que aconteceu nem o que procurar.

> [!atencao] O código certo nem sempre é óbvio
>
> Uma tarefa agendada pode servir para **voltar** ou só para **executar** algo. A técnica aparece em mais de uma coluna do ATT&CK. Escolha pelo objetivo visto no caso, e anote a dúvida.
