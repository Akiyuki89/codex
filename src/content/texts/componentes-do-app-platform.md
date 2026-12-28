> [!definicao]
>
> Um **app** é formado por **componentes**. Cada um é uma parte do sistema, com o próprio código, tamanho e número de cópias. Eles são publicados **juntos**, como um pacote.

> [!analogia] As funções em um restaurante
>
> O **garçom** fala com os clientes. O **cozinheiro** trabalha lá atrás e ninguém o vê. O **cardápio impresso** fica na mesa, sem precisar de gente. A **faxina** acontece antes de abrir. E a **despensa** guarda tudo. É um restaurante só, com papéis diferentes.

```animacao
papeis-do-restaurante-digitalocean
```

## Os tipos

| Componente | No restaurante | Recebe visitas? | Cobrança |
| --- | --- | --- | --- |
| **Service** (serviço) | Garçom | Sim | Por contêiner |
| **Static site** (site estático) | Cardápio | Sim | Gratuito em até 3 apps |
| **Worker** (trabalhador) | Cozinheiro | Não | Por contêiner |
| **Job** (tarefa) | Faxina | Não | Só enquanto roda |
| **Function** (função) | Ajudante por hora | Sim | Por uso |
| **Database** (banco) | Despensa | Não | Por hora |

## Qual usar para quê

- **React, Vue ou HTML já construídos**: site estático.
- **API em Node, Python ou Go**: serviço.
- **Next.js com páginas feitas no servidor**: serviço, porque precisa de um processo ligado.
- **Enviar e-mail e tratar imagem**: trabalhador, lendo uma [fila](/conceitos/filas-de-tarefas).
- **Migração do banco**: tarefa, antes da publicação.

## Um app com três peças

```yaml .do/app.yaml
name: quiosque
region: nyc

static_sites:
  - name: site
    github:
      repo: ana/quiosque
      branch: main
      deploy_on_push: true
    source_dir: site
    build_command: npm run build
    output_dir: dist

services:
  - name: api
    github:
      repo: ana/quiosque
      branch: main
      deploy_on_push: true
    source_dir: api
    http_port: 3000
    instance_count: 2
    instance_size_slug: apps-s-1vcpu-1gb

workers:
  - name: tarefas
    github:
      repo: ana/quiosque
      branch: main
      deploy_on_push: true
    source_dir: api
    run_command: node tarefas.js
    instance_count: 1
    instance_size_slug: apps-s-1vcpu-0.5gb

ingress:
  rules:
    - match:
        path:
          prefix: /api
      component:
        name: api
    - match:
        path:
          prefix: /
      component:
        name: site
```

O repositório é um só. O `source_dir` diz em que pasta está cada peça. É o que se chama de [monorepo](/conceitos/monorepo-no-git).

## Como eles conversam

| De | Para | Endereço |
| --- | --- | --- |
| Visitante | Site | `https://quiosque.example.com/` |
| Visitante | API | `https://quiosque.example.com/api` |
| Trabalhador | API | `http://api:3000`, por dentro |
| API | Banco | A variável que a plataforma entrega |

Trabalhador e tarefa só **chamam** outros. Ninguém consegue chamá-los.

> [!sim] Separe pelo motivo de crescer
>
> Se a API precisa de quatro cópias na sexta à noite e o envio de e-mails não, são dois componentes. Cada um cresce no próprio ritmo.

> [!nao] Um componente por tela
>
> Vinte microsserviços para um projeto de uma pessoa são vinte contas de US$ 5 e vinte coisas para vigiar. Comece com um serviço e um site.

> [!atencao] O /api some no caminho
>
> Por padrão, a plataforma **corta** o prefixo. O pedido `/api/pedidos` chega à sua API como `/pedidos`. Se o programa espera `/api/pedidos`, ele responde 404. Escolha: tirar o `/api` das rotas ou ligar `preserve_path_prefix: true`.
