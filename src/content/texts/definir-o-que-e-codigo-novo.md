> [!definicao]
>
> A **definição de código novo** é a data, a versão ou a branch a partir da qual a mudança conta como **nova**. Ela muda o veredito inteiro: o mesmo código passa com uma e reprova com outra.

> [!analogia] Desde quando você conta?
>
> "Emagreci três quilos." **Desde quando?** Desde o Natal, desde ontem ou desde o casamento são três histórias. Quem muda a data a cada conversa sempre emagreceu. Escolha uma que faça sentido para a **sua** vida, e conte sempre dali.

```animacao
desde-quando-sonar
```

## As quatro

| Definição | O novo começa | Combina com |
| --- | --- | --- |
| Previous version | Na última mudança de versão | Quem lança `1.4`, `1.5`. É o padrão |
| Number of days | Há N dias, no máximo 90 | Entrega contínua |
| Specific analysis | Em uma análise escolhida | Marcar "a partir de hoje" |
| Reference branch | No que difere de outra branch | Branches longas, nas edições pagas |

## Veja a diferença

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/new_code_periods/set" \
  -d project=oficina -d type=NUMBER_OF_DAYS -d value=30
```

```text antes e depois
{"type":"PREVIOUS_VERSION","value":null,"inherited":true}
{"type":"NUMBER_OF_DAYS","value":"30","inherited":null}
```

`inherited: true` quer dizer que vale o ajuste do servidor. Na tela: **Project Settings**, **New Code**.

## Previous version precisa de versão

Com essa definição, o ponto de partida só anda quando **`sonar.projectVersion`** muda. Se você nunca a informa, o servidor usa "não informada" para sempre, e tudo desde a **primeira** análise é novo. Três anos depois, o "código novo" é o sistema inteiro.

```ramos
Tudo aparece como novo
Nunca informei a versão -> Informe, ou troque para dias
Informo uma versão diferente a cada análise -> O novo zera toda vez: use só em entregas
O CI baixou um commit só -> Falta o histórico do Git: fetch-depth 0
Formataram o projeto inteiro -> Todas as linhas mudaram de data: é esperado
```

## Dias: quantos?

Trinta é o ponto de partida. Com **menos**, problemas envelhecem e saem da cobrança antes de alguém agir. Com **mais** de 90, o servidor não aceita: seria grande demais para alguém se sentir dono.

> [!sim] Trocar para fazer passar
>
> Mudar a definição bem na hora em que o portão reprovou é adiantar o relógio. Escolha em um dia calmo, com o time, e deixe quieta.

> [!nao] Uma para o servidor inteiro
>
> Defina o padrão em **Administration**, **New Code**, e deixe os projetos herdarem. Só mude em um projeto que entrega de um jeito diferente dos outros.

> [!atencao] Conte sempre do mesmo dia
>
> Natal, casamento ou trinta dias: escolha o que combina com a sua vida, e pare de mexer no calendário.
