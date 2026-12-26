> [!definicao]
>
> O **OpenTelemetry** surgiu em **2019**, quando dois projetos que resolviam metade do problema cada um decidiram virar um só. Hoje é um projeto da CNCF, a mesma fundação do Kubernetes.

> [!analogia] Cada celular com seu carregador
>
> Antes, cada marca tinha um conector. Trocar de celular era trocar todos os cabos da casa.
>
> O padrão aberto é o USB-C: o cabo continua o mesmo, e você troca só o aparelho.

```animacao
um-conector-para-todos
```

## De onde veio

| Projeto | O que fazia | O que faltava |
| --- | --- | --- |
| **OpenTracing** | Uma API comum para traces | Não trazia implementação nem métricas |
| **OpenCensus** | Bibliotecas prontas de traces e métricas | Concorria com o anterior |
| **OpenTelemetry** | API, SDK, protocolo e Collector juntos | Logs chegaram depois dos outros sinais |

Ter dois padrões era quase pior do que não ter nenhum: quem escrevia uma biblioteca precisava escolher um lado.

## O que você ganha

> [!sim] Trocar sem reescrever
>
> O código conhece só a API do OpenTelemetry. Sair do Jaeger para o Tempo é mudar um endereço.
>
> Durante a migração, o Collector pode enviar para **os dois ao mesmo tempo**.

- **Bibliotecas prontas:** o Express, o driver do PostgreSQL e o cliente do Redis já têm instrumentação.
- **Mesmos nomes:** `http.request.method` significa a mesma coisa em Node, Java e Go.
- **Um trace só** atravessando serviços de linguagens diferentes.

> [!nao] Achar que não existe mais aprisionamento
>
> A coleta fica livre. **Painéis, alertas e consultas**, não: PromQL, TraceQL e a linguagem de cada serviço pago continuam diferentes.
