> [!analogia] O guarda-chuva
>
> Guarda-chuva para chuva, seguro para enchente, abrigo para furacão. Quem mora longe do mar **não constrói abrigo**.

```animacao
circulos-da-falha
```

| Se cair | Proteção | Custo |
| --- | --- | --- |
| **Um pod** | 2 réplicas | Quase nada |
| **Uma máquina** | Réplicas espalhadas, PDB | Pouco |
| **Uma zona** | 3 zonas, com folga | Médio |
| **O cluster** | Outro cluster, com GitOps | Alto |
| **A região** | Outra região, com os **dados** | Muito alto |

## A pergunta difícil é o dado

Copiar a aplicação para outra região é uma tarde. O banco é outra história:

- **Réplica de leitura lá:** simples. Na virada, perde os últimos segundos.
- **Gravar nas duas ao mesmo tempo:** exige resolver conflito. Quase nunca vale.

## Quantos clusters?

- **Dois**, produção e o resto, para começar.
- Mais um por **região**, por exigência de lei ou para limitar o estrago.
- Um por time, só se houver quem cuide de todos.

> [!dominio]
>
> Uma arquitetura que ninguém ensaiou não é resistente. É **otimista**.

## E às vezes, nada disso

Um site com mil acessos por dia não precisa de cluster. Uma máquina com [Docker Compose](/conceitos/docker-compose) e um bom backup cai menos do que um Kubernetes mal cuidado.
