> [!definicao]
>
> O **Visualizador de eventos** é a janela onde o Windows mostra o que anotou. Cada anotação é um **evento**, com data, origem e um número, o **Event ID**. O número é o que importa: ele é igual em todos os idiomas.

> [!analogia] A súmula do jogo
>
> O juiz não escreve um romance sobre a partida. Ele preenche a **súmula**: minuto 32, falta, camisa 7. Minuto 40, cartão, camisa 5. São códigos secos. Quem conhece os códigos lê a súmula e **reconstrói o jogo** inteiro sem ter ido ao estádio. E, se alguém arrancar uma folha, o buraco também conta uma história.

```animacao
sumula-do-jogo-cy
```

## Onde ficam

Abra o `eventvwr.msc`. Em **Logs do Windows** há três que interessam:

- **Segurança:** entradas, contas e permissões. Exige administrador para ler.
- **Sistema:** serviços, drivers, partida e desligamento.
- **Aplicativo:** o que os programas quiseram contar.

Em **Logs de Aplicativos e Serviços** há centenas de outros, um por componente: PowerShell, Defender, agendador de tarefas.

## Os números que valem decorar

| Número | O que aconteceu | Por que importa |
| --- | --- | --- |
| 4624 | Alguém entrou | Quem, de onde e como |
| 4625 | Tentou e errou | Muitos seguidos indicam insistência |
| 4672 | Entrou com poderes especiais | É conta de administrador? |
| 4688 | Um programa abriu | O filme da máquina, se estiver ligado |
| 4698 | Tarefa agendada criada | Jeito comum de permanecer |
| 4697 | Serviço instalado | Idem |
| 4720 | Conta criada | Alguém pediu isso? |
| 4732 | Entrou em um grupo local | É o grupo de administradores? |
| 4740 | Conta bloqueada por erros | Pessoa distraída ou ataque |
| 1102 | O log de segurança foi **apagado** | Quase nunca há bom motivo |

## Como a pessoa entrou

Todo 4624 e 4625 traz o **tipo de logon**. Ele muda a leitura inteira:

| Tipo | Significa |
| --- | --- |
| 2 | No teclado, em frente à máquina |
| 3 | Pela rede, como uma pasta compartilhada |
| 4 | Tarefa agendada |
| 5 | Serviço |
| 7 | Desbloqueou a tela |
| 10 | Área de Trabalho Remota |
| 11 | Com a senha guardada, sem falar com o servidor |

Um tipo 10 às três da manhã, em uma máquina que ninguém acessa de longe, vale um telefonema.

## Filtrar sem se afogar

Um computador anota milhares de eventos por dia. O PowerShell filtra **antes** de trazer, e por isso é rápido:

```text PowerShell, como administrador
# falhas de login das últimas 24 horas, agrupadas por conta
$filtro = @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddDays(-1) }
Get-WinEvent -FilterHashtable $filtro -ErrorAction SilentlyContinue |
  ForEach-Object { ([xml]$_.ToXml()).Event.EventData.Data |
    Where-Object Name -eq 'TargetUserName' } |
  Group-Object '#text' | Sort-Object Count -Descending | Select-Object Count, Name -First 10

# alguém apagou o log?
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 1102 } -ErrorAction SilentlyContinue
```

## Ligue antes de precisar

O evento **4688** vem desligado. Mesmo ligado, ele não mostra o comando inteiro, só o nome do programa. São duas políticas. Elas ficam no `gpedit.msc`, que existe nas edições Pro e Enterprise, ou na política de grupo da empresa:

1. **Auditoria de criação de processo**, com sucesso.
2. **Incluir linha de comando em eventos de criação de processo**, em *Modelos Administrativos → Sistema → Auditoria de Criação de Processo*.

Um cuidado: se alguém passa uma senha no comando, ela vai parar no log.

Confira também o **tamanho**. Quando o log enche, o Windows apaga os mais velhos. Em um servidor movimentado, o espaço de fábrica pode durar poucas horas. Aumente-o e mande cópia para outra máquina, do mesmo jeito que [no Linux](/conceitos/logs-do-linux-para-defesa).

> [!nao] Assustar-se com cada erro vermelho
>
> Um Windows saudável tem erros e avisos todos os dias. O vermelho mostra a gravidade para o **programa**, e não para a segurança. Vá pelos números da tabela.

> [!atencao] O 4625 diz por que falhou
>
> O campo *Sub Status* traz um código. `0xC000006A` é senha errada em conta que existe. `0xC0000064` é conta que **não existe**. Muitos do segundo tipo, com nomes variados, mostram alguém tentando adivinhar nomes.
