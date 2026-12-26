> [!definicao]
>
> O **gatilho** é o evento que faz o workflow começar. Fica no bloco `on`.

> [!analogia] Sensores da casa
>
> Um sensor na porta, outro na janela, um despertador. Você escolhe **quais** ligam o alarme e pode dizer: *só à noite, só a porta da frente*.

```animacao
sensores-do-workflow
```

## Os mais usados

| Evento | Quando |
| --- | --- |
| `push` | Chegaram commits ou uma tag |
| `pull_request` | Um PR abriu, mudou ou reabriu |
| `workflow_dispatch` | Alguém apertou o botão |
| `schedule` | Chegou a hora |
| `release` | Uma versão foi publicada |
| `workflow_call` | Outro workflow chamou este |
| `merge_group` | O PR entrou na fila de merge |

## Filtrando

```yaml
on:
  push:
    branches: [main, "release/**"]
    tags: ["v*"]
    paths-ignore: ["docs/**", "**.md"]
  pull_request:
    branches: [main]
    types: [opened, synchronize, reopened, ready_for_review]
```

| Filtro | Leitura |
| --- | --- |
| `branches` | Só nestas branches. Em PR, vale a branch de **destino** |
| `tags` | Só nestas tags |
| `paths` | Só se um destes arquivos mudou |
| `types` | Só nestes acontecimentos |

> [!atencao] paths e check obrigatório não combinam
>
> Se o workflow não roda por causa do filtro, o check obrigatório fica **esperando para sempre** e o PR não pode ser aceito. A saída está em [Monorepo](/conceitos/monorepo-no-github-actions).

## O que o PR testa de verdade

Em `pull_request`, o checkout traz uma **junção temporária** da sua branch com a de destino. Por isso, um PR pode falhar mesmo passando na sua máquina: alguém mudou a `main`.

Se há conflito, essa junção não existe, e o workflow **não roda**.

## Push duplicado

> [!nao] Rodar tudo em dobro
>
> Com `on: [push, pull_request]` sem filtro, cada commit em um PR dispara **duas** execuções iguais.
>
> Use `push` só para a `main` e `pull_request` para o resto.

> [!atencao] O robô não acorda o robô
>
> Um commit feito com o `GITHUB_TOKEN` não dispara `push`. É de propósito, para evitar laço infinito. Já um PR criado por ele dispara, mas fica esperando alguém clicar em **Approve workflows to run**.
