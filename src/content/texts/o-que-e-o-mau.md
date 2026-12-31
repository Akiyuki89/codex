> [!definicao]
>
> O **Mau** é a plataforma oficial de deploy do **NestJS**, o framework de back-end. Você roda um comando, e ele cria na **AWS** o que a API precisa para funcionar.

> [!analogia] O despachante
>
> Dá para ir sozinho ao órgão público: você descobre a fila, os papéis, os carimbos. Ou contratar um **despachante** que conhece o caminho. O órgão continua cobrando as taxas dele. O despachante cobra o serviço.

```animacao
despachante-no-orgao-mau
```

## Quem é quem

| Parte | Papel |
| --- | --- |
| **NestJS** | O framework em que você escreve a API |
| **AWS** | A nuvem onde ficam as máquinas |
| **Mau** | O painel e o comando que montam tudo na AWS |

## O que ele faz

- Publica APIs e microsserviços.
- Cria PostgreSQL, MySQL, MongoDB, Redis e outros.
- Cria filas: RabbitMQ, Kafka, NATS.
- Roda workers, tarefas agendadas e funções.
- Mostra logs, medidas e o estado da aplicação.
- Aumenta o número de cópias.

## O que ele não faz

- Hospedar front. O React vai para a [Netlify](/conceitos/deploy-do-front-na-netlify) ou a [Vercel](/conceitos/deploy-do-front-na-vercel).
- Publicar Express, Python ou PHP puros: o comando procura o `nest-cli.json`.

## Para quem

| Combina | Não combina |
| --- | --- |
| Empresa pequena com API Nest que precisa da AWS | Primeiro projeto de estudo |
| Time sem alguém de infraestrutura | Orçamento de poucos dólares por mês |
| Projeto que precisa de fila e banco juntos | API que recebe dez visitas por dia |

> [!sim] Saiba o básico da AWS mesmo assim
>
> Região, custo e apagar o que não usa continuam sendo decisão sua.

> [!nao] Achar que a assinatura cobre as máquinas
>
> A AWS cobra separado, pelo que ficar ligado.

> [!atencao] Não confunda com nada
>
> O pacote é `@nestjs/mau`, e o site é `mau.nestjs.com`. Pesquisar só "mau" não leva a lugar nenhum.
