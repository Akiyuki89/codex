> [!analogia] Para que tamanho de festa?
>
> **Compose** é cozinhar em casa. **ECS** é um buffet contratado: pouca escolha, pouco trabalho. **Kubernetes** é montar a própria cozinha industrial: faz qualquer coisa, e alguém precisa cuidar dela todo dia.

| | Docker Compose | ECS | Kubernetes |
| --- | --- | --- | --- |
| **Máquinas** | Uma | Várias, na AWS | Várias, em qualquer lugar |
| **Repõe em outra máquina** | Não | Sim | Sim |
| **Escala sozinho** | Não | Sim | Sim |
| **Ecossistema** | Pequeno | AWS | Enorme |
| **Trabalho de operar** | Baixo | Médio | Alto |

## Faz sentido quando

- São muitos serviços e vários times publicando.
- Você precisa rodar em mais de uma nuvem, ou no seu datacenter.
- Há alguém com tempo para cuidar do cluster.
- Você quer usar ferramentas que só existem nele.

> [!nao] Não faz sentido quando
>
> São dois serviços e um banco. Um servidor com Compose, ou um serviço gerenciado, resolve com um décimo do esforço.

> [!atencao] EKS não é ECS
>
> O **EKS** é Kubernetes: seus arquivos servem em outra nuvem. O **ECS** é da AWS, com formato próprio.
