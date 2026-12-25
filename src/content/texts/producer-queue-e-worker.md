> [!definicao]
>
> O **producer** cria a tarefa. A **queue** guarda. O **worker** (ou consumer) retira e executa.

> [!analogia] Garçom, balcão e cozinheiro
>
> O **garçom** é o producer: anota e prende a comanda. O **balcão** é a queue. O **cozinheiro** é o worker.
>
> O garçom não precisa saber quem vai cozinhar, nem se há um ou cinco cozinheiros.

## Os papéis

```ramos
Fila "relatorios"
Worker 1
Worker 2
Worker 3
```

| Papel | Onde costuma rodar | O que faz |
| --- | --- | --- |
| Producer | Na API | Adiciona o job e responde |
| Queue | No Redis | Guarda os jobs e os estados |
| Worker | Em um processo próprio | Pega um job, executa e registra o fim |

Cada job vai para **um** worker. Colocar mais workers divide o trabalho; não repete.

## O que vai dentro do job

```json
{ "relatorioId": "r_91", "formato": "pdf" }
```

> [!sim] Mande a referência
>
> Envie o **id** e deixe o worker buscar o resto no banco. O job fica leve, e o dado chega atualizado.

> [!nao] Não mande o mundo
>
> Um arquivo em base64 ou o usuário inteiro ocupa memória do Redis, envelhece na fila e ainda expõe dados pessoais.
