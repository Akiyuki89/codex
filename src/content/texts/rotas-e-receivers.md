> [!definicao]
>
> Uma **rota** diz: “alertas com **estes** rótulos vão para **aquele** destino”. O **receiver** é o destino, com nome e canais. As rotas formam uma **árvore**: o alerta entra pelo topo e desce até o galho que combina com ele.

> [!analogia] A triagem dos Correios
>
> O envelope chega ao centro. Primeiro olham o **estado**, depois a **cidade**, depois o **bairro**. Cada nível é mais específico. Se o endereço não bate com nada, ele fica no **balcão geral**, e não no lixo.

```animacao
triagem-das-cartas
```

## O objetivo da Nina

- Problema crítico: **telefone** do plantão.
- Aviso: canal do **chat**.
- Qualquer coisa do banco de dados: também para a **equipe do banco**.
- O que ninguém previu: chat geral.

## O arquivo

```yaml alertmanager.yml
route:
  receiver: chat-geral
  group_by: [alertname]
  routes:
    - matchers: [team = "banco"]
      receiver: equipe-banco
      continue: true

    - matchers: [severity = "critical"]
      receiver: plantao
      repeat_interval: 1h

    - matchers: [severity = "warning"]
      receiver: chat-avisos

receivers:
  - name: chat-geral
  - name: equipe-banco
  - name: plantao
  - name: chat-avisos
```

Um `receiver` só com nome é aceito e **não manda nada**. Aqui serve para testar o caminho.

## Ver a árvore

```bash
amtool config routes show --config.file=alertmanager.yml
```

```text saída
Routing tree:
.
└── default-route  receiver: chat-geral
    ├── {team="banco"}  continue: true  receiver: equipe-banco
    ├── {severity="critical"}  receiver: plantao
    └── {severity="warning"}  receiver: chat-avisos
```

## Testar o caminho

Sem enviar nenhuma mensagem, pergunte para onde iria:

```bash
amtool config routes test --config.file=alertmanager.yml severity=critical
```

Cinco alertas diferentes:

```text saída
severity=critical                  → plantao
severity=warning                   → chat-avisos
severity=critical team=banco       → equipe-banco,plantao
severity=info                      → chat-geral
severity=Critical                  → chat-geral
```

Leia as duas últimas com atenção:

- `severity=info` não casou com nada e caiu no **chat geral**. É a rede de proteção.
- `severity=Critical`, com **C maiúsculo**, também. Um problema crítico foi parar no chat, porque a comparação diferencia maiúsculas.

Esse comando cabe no CI: escreva os casos importantes e falhe se algum mudar de destino.

```bash
amtool config routes test --config.file=alertmanager.yml \
  --verify.receivers=plantao severity=critical
```

## A ordem e o continue

As rotas irmãs são testadas **de cima para baixo**. Na primeira que casa, a busca **para**.

O `continue: true` muda isso: “entregue aqui **e continue** procurando”. Por isso o alerta crítico do banco chegou aos dois. Sem o `continue`, a equipe do banco receberia, e o plantão **não**.

## Os comparadores

| Sinal | Exemplo |
| --- | --- |
| `=` | `severity = "critical"` |
| `!=` | `ambiente != "teste"` |
| `=~` | `team =~ "banco\|dados"` |
| `!~` | `alertname !~ "Teste.*"` |

Vários na mesma lista querem dizer **e**. Como no PromQL, a expressão regular precisa cobrir o valor inteiro.

## Herança

Uma rota filha recebe da mãe tudo que não redefinir: `group_by`, tempos, destino. No exemplo, só o plantão repete a cada 1 hora. Os outros usam o padrão, de 4 horas.

Dá para ter filhas dentro de filhas:

```yaml
- matchers: [team = "pedidos"]
  receiver: chat-pedidos
  routes:
    - matchers: [severity = "critical"]
      receiver: plantao-pedidos
```

Tudo de pedidos vai para o chat deles, exceto o crítico, que toca o telefone.

## Só em certo horário

Avisos não precisam chegar às 3h:

```yaml
time_intervals:
  - name: comercial
    time_intervals:
      - weekdays: ["monday:friday"]
        times: [{ start_time: "09:00", end_time: "18:00" }]
        location: America/Sao_Paulo
```

Na rota, `active_time_intervals: [comercial]`. O alerta continua ativo e aparece na tela. Só o envio espera. Sem o `location`, o horário é UTC.

> [!nao] Uma rota para cada alerta
>
> A árvore vira um cipoal que ninguém mexe. Encaminhe por **equipe** e **severidade**, e deixe cada regra dizer as suas.

> [!atencao] Quem cuida do balcão geral?
>
> Se ele vai para um canal que ninguém lê, alertas sem dono somem ali. Trate cada mensagem naquele canal como um erro de cadastro a corrigir.
