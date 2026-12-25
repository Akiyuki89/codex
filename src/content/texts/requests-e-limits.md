> [!analogia] O restaurante
>
> **Request** é a reserva: a mesa é sua, mesmo que você não apareça. **Limit** é a lotação. Comeu demais (**CPU**), o garçom demora a trazer mais. Ocupou espaço demais (**memória**), você é convidado a sair.

```animacao
reserva-e-teto
```

```yaml
resources:
  requests:
    cpu: 250m          # um quarto de processador
    memory: 512Mi
  limits:
    memory: 512Mi
```

## O que cada um faz

| | Request | Limit |
| --- | --- | --- |
| **Quem usa** | O scheduler, para achar lugar | O kernel, para segurar |
| **CPU** | Garante a fatia na disputa | Freia (**throttling**) |
| **Memória** | Garante o lugar | Mata (**OOMKilled**, código 137) |

> [!dominio]
>
> O node fica "cheio" pela soma das **reservas**, e não pelo uso. É por isso que um cluster com 15% de CPU em uso recusa pods.

## Limite de CPU: sim ou não?

- **Sem limite:** a aplicação aproveita o que está sobrando. É a escolha de muita gente para APIs.
- **Com limite:** o uso fica previsível, ao custo de lentidão mesmo com a máquina livre. Bom para ambientes de vários clientes.

Nos dois casos, o **request** protege os vizinhos.

## Como achar os números

1. Comece com um palpite: 100m e 256Mi.
2. Rode com carga parecida com a real.
3. `kubectl top pods --containers`, ou o gráfico de uma semana.
4. **CPU:** request perto do uso normal. **Memória:** request igual ao limit, com uma folga acima do pico.

## Sem recriar o pod

Desde a versão 1.35, dá para mudar com o pod no ar:

```bash
kubectl patch pod POD --subresource resize \
  -p '{"spec":{"containers":[{"name":"api","resources":{"requests":{"cpu":"500m"}}}]}}'
```

> [!atencao] Node.js e Java
>
> O programa precisa conhecer o limite. Em Node, ajuste `--max-old-space-size` para uns 75% dele. Em Java, `-XX:MaxRAMPercentage=75`.
