> [!definicao]
>
> Traces guardam endereços, consultas e mensagens de erro. É fácil um **CPF, token ou e-mail** entrar ali sem ninguém perceber e ficar visível para a empresa inteira.

> [!analogia] A tarja preta
>
> Antes de tirar cópia de um documento, você cobre o que não pode aparecer. Se a cópia já foi distribuída, a tarja chegou tarde.

```animacao
tarja-preta
```

## 1. Não coletar

A própria instrumentação grava a linha de comando do processo e o nome do usuário do sistema. Se uma senha vai por argumento, ela vai junto. Escolha os detectores:

```bash
export OTEL_NODE_RESOURCE_DETECTORS=env,host,serviceinstance
```

## 2. Limpar no Collector

```yaml
processors:
  filter/saude:
    error_mode: ignore
    trace_conditions:
      - span.attributes["url.path"] == "/health"

  attributes/remove:
    actions:
      - key: http.request.header.authorization
        action: delete

  redaction:
    allow_all_keys: true
    blocked_values:
      - "[0-9]{3}\\.[0-9]{3}\\.[0-9]{3}-[0-9]{2}"
    summary: info

  transform:
    error_mode: ignore
    trace_statements:
      - replace_pattern(span.attributes["url.full"], "token=[^&]*", "token=***")
```

Enviamos um span cheio de problemas. Veja o que saiu:

| Atributo | Entrou | Saiu |
| --- | --- | --- |
| `http.request.header.authorization` | `Bearer abc` | *(apagado)* |
| `nota` | `cpf 123.456.789-00` | `cpf ****` |
| `url.full` | `…?token=segredo&b=1` | `…?token=***&b=1` |
| Span `GET /health` | um span | *(descartado)* |

> [!atencao] Ordem e alcance
>
> Ponha a limpeza **antes** de qualquer exporter e repita nos três pipelines. Limpar os traces e esquecer os logs não resolve.

> [!nao] Achar que hash é anônimo
>
> A ação `hash` troca o CPF por um código fixo. Como só existem alguns bilhões de CPFs, dá para calcular todos e **descobrir o original**. Se não precisa do dado, apague.

> [!sim] Lista do que pode
>
> Em sistemas muito sensíveis, inverta: em `redaction`, use `allowed_keys` com a lista do que **pode** passar. O que for novo fica de fora até alguém liberar.
