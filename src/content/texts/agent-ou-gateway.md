> [!definicao]
>
> **Agent** é um Collector **perto da aplicação**, geralmente um por máquina. **Gateway** é um Collector **central**, com várias cópias atrás de um endereço único.

> [!analogia] A agência do bairro e o centro de distribuição
>
> A **agência** fica a dois passos e sabe de que rua veio o pacote. O **centro de distribuição** vê tudo e decide o que segue para onde.
>
> Cidade pequena vive só com a agência. País inteiro precisa dos dois.

```animacao
agencia-e-centro
```

## Comparando

| | Agent | Gateway |
| --- | --- | --- |
| Onde | Em cada máquina | Um serviço central |
| Sabe bem | Nome do pod, do nó, arquivos de log | Regras da empresa inteira |
| Guarda senha do backend | Melhor não | Sim |
| Amostragem pela cauda | Não serve: vê só um pedaço do trace | Sim |
| Se cair | Afeta uma máquina | Afeta todos, por isso tem várias cópias |

## Os três desenhos

**Só o agent**

```fluxo
Aplicação
Agent na mesma máquina
Backend
```

**Só o gateway**

```fluxo
Aplicação
Gateway com 2 ou mais cópias
Backend
```

**Os dois**

```fluxo
Aplicação
Agent enriquece
Gateway filtra, amostra e autentica
Backend
```

> [!sim] Por onde começar
>
> Poucos serviços e nenhuma coleta de log de máquina? **Só o gateway**, com duas cópias. Kubernetes com logs e métricas dos nós? **Agent e gateway**.
