```bash
docker swarm init                       # na primeira máquina
docker swarm join-token worker          # mostra o comando para as outras
docker node ls
```

- **Manager:** guarda o estado do cluster e decide onde cada coisa roda.
- **Worker:** executa.
- **Serviço:** o que você quer, como "3 réplicas da API".
- **Task:** um container desse serviço.

## Você declara, ele mantém

```animacao
swarm-repoe
```

> [!dominio]
>
> Você não diz **o que fazer**. Diz **como deve estar**, e o orquestrador corrige a diferença. O Kubernetes funciona do mesmo jeito.

## Por que um número ímpar de managers

Eles votam, e é preciso **maioria**:

| Managers | Maioria | Aguenta perder |
| --- | --- | --- |
| 1 | 1 | 0 |
| 2 | 2 | **0** |
| 3 | 2 | 1 |
| 5 | 3 | 2 |

Dois managers são **piores** do que um: qualquer um que cair para as decisões.

> [!atencao] Perdeu a maioria?
>
> O que está rodando continua. Mas ninguém consegue publicar, escalar ou mudar nada até ela voltar.

> [!sim] Quando escolher
>
> Poucos servidores, time pequeno, gente que já conhece o Compose e quer sair de uma máquina só.

> [!atencao] Não confunda
>
> O "Docker Swarm" antigo, um programa separado, foi abandonado. O **Swarm mode**, que vem no Docker, continua mantido.
