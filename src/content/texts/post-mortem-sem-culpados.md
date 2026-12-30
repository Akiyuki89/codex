> [!definicao]
>
> Um **post-mortem** é o relatório escrito **depois** de um incidente: o que houve, quanto custou, por que aconteceu e o que vai mudar. **Sem culpados** quer dizer que ele procura falhas no **sistema**, no processo, nas ferramentas e nos avisos, e não na pessoa que apertou o botão.

> [!analogia] A investigação do acidente aéreo
>
> Quando um avião tem um acidente, ninguém encerra o caso com “o piloto errou”. A pergunta é: **por que aquele erro foi possível?** O botão parecia com outro? O aviso não tocou? É por isso que voar ficou tão seguro. Quem relata um erro **ajuda**, e não é punido.

```animacao
investigacao-do-aviao
```

## Por que sem culpados

Se quem conta a verdade é castigado, na próxima vez **ninguém conta**. E aí a causa fica escondida e volta.

| Em vez de | Escreva |
| --- | --- |
| “o Beto esqueceu o log ligado” | “o log detalhado pode ser ligado sem prazo para desligar” |
| “a Sol demorou a perceber” | “não havia aviso de disco na loja 1” |
| “deveriam ter testado” | “o teste não cobre disco quase cheio” |

A coluna da direita aponta para algo que se pode **consertar**.

## Um relatório completo

O caso é a sexta-feira da pizzaria. Os números de impacto foram calculados dos dados do laboratório. A causa e os personagens são **inventados**, para o exemplo ficar inteiro.

> ### Pedidos recusados na loja 1, sexta, 18/12/2026
>
> **Resumo.** Por 25 minutos, cerca de um em cada dez pedidos da loja 1 falhou, e os demais demoraram quase três vezes mais. O disco estava sendo tomado por um log detalhado, ligado naquela tarde.

**Impacto**, das 20h05 às 20h30:

```text saída
pedidos na loja 1:     654
recusados na loja 1:   67  (10%)
recusados nas duas:    69 de 1073  (6.4%)
```

**Linha do tempo** (horário de Brasília)

| Hora | O que houve |
| --- | --- |
| 15h30 | Log detalhado ligado na loja 1, para investigar outro problema |
| 20h05 | **Começam** as falhas |
| 20h15 | Alerta toca; a Sol atende em 1 minuto |
| 20h19 | Localizado: só loja 1, só gravação |
| 20h30 | Loja 1 fora do balanceador. **Clientes sem impacto** |
| 20h41 | Log detalhado encontrado e desligado |
| 21h10 | Loja 1 volta |

**Por que aconteceu**

1. Por que os pedidos falharam? A gravação esperava o disco e estourava o tempo.
2. Por que o disco estava ocupado? O log detalhado escrevia sem parar.
3. Por que ficou ligado cinco horas? Nada o desliga, e nada avisa.
4. Por que ninguém viu o disco? O alerta que prevê o disco cheio só existia para a loja 2.

**O que foi bem**

- O alerta de sintoma tocou, mesmo sem ninguém ter previsto **esta** causa.
- O runbook fez conferir a versão antes de voltá-la.

**O que atrapalhou**

- Dez minutos entre o começo e o aviso.
- Onze minutos entre localizar e tirar a loja: o comando não estava no runbook.

**Ações**

| Ação | Dono | Prazo |
| --- | --- | --- |
| Log detalhado se desliga sozinho em 30 min | Beto | 23/12 |
| Comando de tirar a loja do balanceador no runbook | Sol | 21/12 |
| Alerta de disco previsto para **todas** as máquinas | Sol | 08/01 |

## As partes que importam

- **Linha do tempo com horas.** Dela saem os dois números que melhoram com o tempo: quanto se levou para **perceber** e quanto para **conter**.
- **Impacto no cliente.** “Disco a 91%” não é impacto. “67 pedidos recusados” é.
- **O que foi bem.** Serve para não desmontar, no futuro, algo que funcionou.

## “Causa raiz” é quase sempre plural

O log ligado, sozinho, não derrubaria nada. O disco pequeno, também não. Foi a **soma**. Procure as condições que se juntaram. Tirar qualquer uma delas já teria evitado o problema.

E desconfie quando a corrente de porquês termina em uma pessoa. Pergunte mais um.

## Ações que saem do papel

- [ ] No máximo **quatro**
- [ ] Cada uma com **um** nome e **uma** data
- [ ] Entram na mesma fila do trabalho normal
- [ ] Ao menos uma **impede** a repetição, e não só avisa antes
- [ ] Nenhuma é “tomar mais cuidado”

Um mês depois, confira quantas foram feitas. Post-mortem com ações abandonadas ensina que escrever é perda de tempo.

## Quando escrever

Combine antes, para não ser castigo: sempre que o cliente sentiu, que se perderam dados, que alguém foi acordado, ou que **quase** deu errado. O quase é o mais barato de todos.

A reunião tem uma hora. O texto vai antes, para ser lido. E depois ele fica **público dentro da empresa**, com um lugar fácil de buscar.

> [!nao] Punir no corredor
>
> Não adianta o texto ser gentil se a pessoa ouve piadas por um mês. Quem lidera dá o exemplo, contando os próprios erros primeiro.

> [!atencao] Leia os dos outros
>
> Muitas empresas publicam os seus. São a leitura mais útil da área: o incidente de graça, sem a madrugada.
