```ramos
Quantas máquinas e quantas pessoas?
Uma máquina: Compose
Algumas, time pequeno: Swarm
Na AWS, sem cluster para cuidar: ECS Fargate
Muitos serviços e um time de plataforma: Kubernetes
```

| | Compose | Swarm | ECS Fargate | Kubernetes |
| --- | --- | --- | --- | --- |
| **Máquinas** | 1 | Várias | Não aparecem | Várias |
| **Repõe se cair** | O processo | A réplica | A tarefa | O pod |
| **Escala sozinho** | Não | Não | Sim | Sim |
| **Para aprender** | Horas | Dias | Dias | Meses |
| **Preso a um fornecedor** | Não | Não | AWS | Não |

> [!dominio]
>
> A pergunta não é "qual é o melhor?". É **"qual complexidade o meu time consegue operar?"**

## Do Docker para o ECS

```text
compose.yaml          →   Task Definition
services.api          →   containerDefinitions[]
mem_limit, cpus       →   memory, cpu
environment, secrets  →   environment, secrets (Secrets Manager)
ports                 →   portMappings + Load Balancer
restart               →   Service, com desiredCount
```

Duas permissões que se confundem:

- **Execution Role:** usada **antes** de rodar. Baixa a imagem e lê os segredos.
- **Task Role:** usada **pela aplicação**. Acessa o S3, a fila, o que ela precisar.

> [!atencao] `CannotPullContainerError`
>
> A Execution Role não pode ler o ECR, ou a tarefa está em uma rede privada sem saída para ele.

> [!nao] Kubernetes para um CRUD
>
> Cluster, ingress, operadores, atualizações a cada poucos meses. Se são dois serviços e uma pessoa cuidando, esse tempo sai do produto. YAGNI também vale para infraestrutura.

> [!sim] Uma imagem bem feita serve em todos
>
> Processo único, configuração por variáveis, saúde, SIGTERM e logs na saída padrão. Com isso, mudar de orquestrador é trocar arquivos, e não reescrever a aplicação.
