> [!definicao]
>
> Um **log vale a pena** quando ajuda a **perceber** um problema ou a **contar** o que aconteceu, a um custo que cabe no bolso. O resto é barulho pago.

> [!analogia] A despensa da cozinha
>
> A **despensa** é pequena. Quem compra **tudo** do mercado não acha o arroz, e o tomate apodrece no fundo. Quem compra só bala passa fome. A avó pensa ao contrário: “o que vamos **cozinhar** nesta semana?” Arroz, feijão, ovo: na prateleira da frente. Aquele tempero raro: um **pouquinho**, no alto. E ela põe **etiqueta com data** em cada pote.

```animacao
despensa-da-cozinha-cy
```

## Comece pelo pior dia

É segunda, 7h, e o portal foi invadido. Estas são as perguntas que alguém vai fazer. Que registro responde a cada uma?

| Pergunta | Registro | Temos? |
| --- | --- | --- |
| Por onde entraram? | VPN, login, proxy web | Sim |
| Com que conta? | Servidor de identidade | Sim |
| Que contas criaram? | Sistema e identidade | Sim |
| O que rodaram? | Execução de programas | **Não** |
| O que levaram? | Firewall, armazenamento | Só 7 dias |
| Desde quando? | Todos, com prazo longo | **Não** |

Duas linhas com “não” já dizem o próximo trabalho. Faça essa tabela com a sua equipe em meia hora.

## A ordem que costuma render mais

**Prateleira da frente primeiro**

```fluxo
Identidade: login, MFA, conta e permissão nova
Porta da rua: VPN, proxy web, e-mail
Ações de administrador e da nuvem
Execução de programas nos servidores
DNS e conexões de saída
Aplicação: quem leu o quê
```

O último costuma ser esquecido, e é ele que diz **quais fichas** foram vistas.

## Um registro que responde

| Ruim | Bom |
| --- | --- |
| `erro ao salvar` | `2026-12-28T22:07:02-03:00 portal conta=ana acao=ver_ficha alvo=4471 ip=198.51.100.7 resultado=negado` |

O segundo tem **quando**, **onde**, **quem**, **o quê**, **de onde** e **deu certo?**. Se falta um desses campos, a investigação para ali.

Um item que muita gente esquece é registrar o **sucesso**. Mil recusas contam uma tentativa. O acerto que veio depois conta o problema.

## Windows: poucos números

| Evento | Conta |
| --- | --- |
| 4624 e 4625 | Login que deu certo e que falhou |
| 4688 | Programa iniciado. Precisa ser ligado, com a linha de comando |
| 4720 | Conta criada |
| 4728 e 4732 | Alguém entrou em um grupo |
| 4698 | Tarefa agendada criada |
| 7045 | Serviço instalado |
| 1102 | **O log de segurança foi apagado** |

A Microsoft publica uma [lista maior](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/appendix-l--events-to-monitor), com a importância de cada um.

## O que deixar de fora

- Permitidos do firewall, linha por linha: guarde um **resumo** por hora
- Mensagens de depuração
- O mesmo evento vindo de três lugares
- Corpo de requisições: traz senha e dado pessoal

## Quanto tempo?

Uma invasão pode levar meses até ser percebida. Um bom ponto de partida é **90 dias** com busca rápida e **um ano** em armazenamento barato. Para a aplicação web, o Marco Civil da Internet pede seis meses de registros de acesso de provedores de aplicação.

- [ ] Cada fonte está ligada a uma pergunta
- [ ] Os seis campos aparecem em todas
- [ ] O sucesso também é registrado
- [ ] Sei o tamanho por dia de cada fonte
- [ ] Procurei, hoje, um evento de 80 dias atrás, e achei

> [!nao] Ligar o registro no dia do incidente
>
> Ele só conta o que acontece **depois** de ligado. Se a execução de programas estava desligada, essa parte da história não existe, e nenhum especialista a recupera.

> [!atencao] Log também é dado pessoal
>
> Quem entrou, de onde e a que horas descreve a rotina de alguém. Diga às pessoas o que é registrado, limite quem lê e respeite o prazo de apagar.
