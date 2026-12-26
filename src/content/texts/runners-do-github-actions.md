> [!definicao]
>
> Um **runner** é a máquina que executa um job. O GitHub oferece máquinas prontas, e você também pode usar as suas.

> [!analogia] A cozinha alugada por hora
>
> Você chega e encontra tudo limpo, com fogão e panelas. Cozinha, leva o prato e vai embora. **A próxima pessoa não encontra nada seu**, nem as sobras.

## As máquinas do GitHub

| `runs-on` | Sistema |
| --- | --- |
| `ubuntu-latest` | Linux, a escolha padrão |
| `ubuntu-24.04`, `ubuntu-26.04` | Linux em versão fixa |
| `ubuntu-24.04-arm` | Linux em processador ARM |
| `windows-latest` | Windows |
| `macos-latest` | macOS, para apps da Apple |

Já vêm com Git, Docker, Node, Python, Java, Go e muito mais.

```yaml
jobs:
  linux:
    runs-on: ubuntu-24.04
    steps:
      - run: docker --version
```

## latest ou versão fixa?

| | `ubuntu-latest` | `ubuntu-24.04` |
| --- | --- | --- |
| Atualiza sozinho | Sim | Não |
| Pode quebrar sem você mudar nada | Sim | Raramente |
| Exige lembrar de trocar | Não | Sim, a imagem um dia é retirada |

## Limites que importam

| Limite | Valor |
| --- | --- |
| Duração de um job | 6 horas |
| Duração do workflow inteiro | 35 dias |
| Jobs ao mesmo tempo no plano gratuito | 20 |

> [!atencao] Sempre defina timeout-minutes
>
> Um teste travado fica rodando por **seis horas** e consome a cota. Com `timeout-minutes: 10`, ele para em dez minutos.

## Rodando dentro de um contêiner

```yaml
jobs:
  testes:
    runs-on: ubuntu-latest
    container: node:24-bookworm-slim
    steps:
      - run: node --version
```

Os passos rodam **dentro** da imagem. É útil para ter o mesmo ambiente do servidor.
