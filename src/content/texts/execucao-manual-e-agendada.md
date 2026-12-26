> [!definicao]
>
> `workflow_dispatch` coloca um **botão** na aba Actions. `schedule` roda **sozinho**, em horários marcados.

> [!analogia] Campainha e despertador
>
> A **campainha** toca quando alguém aperta. O **despertador** toca na hora marcada, mesmo sem ninguém por perto.

## O botão com formulário

```yaml .github/workflows/publicar.yml
name: Publicar

on:
  workflow_dispatch:
    inputs:
      ambiente:
        description: Onde publicar
        type: choice
        options: [homologacao, producao]
        default: homologacao
      simular:
        description: Só mostrar o que faria
        type: boolean
        default: true

permissions:
  contents: read

jobs:
  publicar:
    runs-on: ubuntu-latest
    steps:
      - env:
          AMBIENTE: ${{ inputs.ambiente }}
          SIMULAR: ${{ inputs.simular }}
        run: echo "Publicando em $AMBIENTE (simulação $SIMULAR)"
```

```bash Pelo terminal
gh workflow run publicar.yml -f ambiente=producao -f simular=false
```

## O despertador

```yaml
on:
  schedule:
    - cron: "17 6 * * 1-5"
      timezone: America/Sao_Paulo
```

Lê-se: às 6h17, de segunda a sexta, no horário de São Paulo.

```text
┌ minuto
│  ┌ hora
│  │ ┌ dia do mês
│  │ │ ┌ mês
│  │ │ │ ┌ dia da semana (0 é domingo)
17 6 * * 1-5
```

> [!atencao] Não marque na hora cheia
>
> Meio mundo agenda para `0 * * * *`. Nesse pico, a execução **atrasa ou é descartada**. Prefira um minuto quebrado, como 17 ou 43.

| Regra | Valor |
| --- | --- |
| Fuso sem `timezone` | UTC |
| Intervalo mínimo | 5 minutos |
| Branch | Só a padrão |
| Repositório público parado | Desliga depois de 60 dias |

> [!nao] Usar para algo pontual ao segundo
>
> Agendamento do GitHub é “mais ou menos nessa hora”. Para cobrar clientes à meia-noite, use um agendador do seu sistema.
