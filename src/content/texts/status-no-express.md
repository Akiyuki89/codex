> [!definicao]
>
> O **status** é o número que abre toda resposta e diz **como foi**. No Express, você escolhe com `res.status(número)`. O **redirecionamento** é um caso especial: a resposta diz “isso está em outro endereço”.

> [!analogia] As cores do semáforo do exame
>
> O resultado do laboratório vem com uma **tarja**. Verde: normal. Amarela: vá para outro setor. Vermelha: você fez o preparo errado. Preta: a máquina quebrou. Antes de ler uma linha, você já sabe **de quem é o problema**. O primeiro dígito do status é essa tarja.

```animacao
tarja-do-exame-express
```

## O primeiro dígito

| Começa com | Quer dizer | De quem é |
| --- | --- | --- |
| `2` | Deu certo | |
| `3` | Está em outro lugar, ou você já tem a cópia | |
| `4` | O pedido tem um problema | De quem pediu |
| `5` | O servidor falhou | Seu |

## Os que você vai usar

| Status | Quando |
| --- | --- |
| `200` OK | Leitura ou mudança que deu certo |
| `201` Created | Algo foi criado. Mande o `Location` com o endereço |
| `202` Accepted | Aceito, e será feito [depois](/conceitos/tarefas-em-segundo-plano-no-express) |
| `204` No Content | Deu certo, e não há o que mostrar |
| `400` Bad Request | O pedido está malformado ou inválido |
| `401` Unauthorized | Não sei **quem** é você |
| `403` Forbidden | Sei quem é, e você **não pode** |
| `404` Not Found | Não existe |
| `409` Conflict | Bate com o estado atual, como e-mail repetido |
| `422` Unprocessable Content | O formato está certo, mas os dados não fazem sentido |
| `429` Too Many Requests | [Pedidos demais](/conceitos/limite-de-requisicoes-no-express) |
| `500` Internal Server Error | Defeito no seu código |
| `503` Service Unavailable | Fora do ar por um momento |

Entre `400` e `422`, os dois são aceitos para [validação](/conceitos/validacao-no-express). Escolha **um** e use na API inteira. Esta trilha usa o `400`.

```ts app.ts
import express from 'express'

const app = express()

app.get('/reservas/:id', (req, res) => {
  if (req.params.id !== '1') {
    res.status(404).json({ erro: 'Reserva não encontrada' })
    return
  }
  res.json({ id: 1 })
})

app.delete('/reservas/:id', (req, res) => {
  res.status(204).end()
})

app.get('/acervo', (req, res) => {
  res.redirect(301, '/livros')
})

app.post('/reservas', (req, res) => {
  res.redirect(303, '/reservas/1')
})

app.listen(3000)
```

```bash
curl -i http://localhost:3000/reservas/9
```

```http Resposta resumida
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8
{"erro":"Reserva não encontrada"}
```

> [!nao] 200 com erro dentro
>
> `res.json({ sucesso: false })` sai como **200**. O navegador, o cache, o monitoramento e o `fetch` acham que deu tudo certo.

## Redirecionar

O `res.redirect` envia um status `3xx` e o cabeçalho `Location`. O navegador segue sozinho:

```bash
curl -i http://localhost:3000/acervo
```

```http Resposta resumida
HTTP/1.1 301 Moved Permanently
Location: /livros
```

| Status | Duração | Método no próximo pedido |
| --- | --- | --- |
| `301` | Para sempre | O navegador costuma trocar `POST` por `GET` |
| `302`, o padrão | Por enquanto | O mesmo costume do 301 |
| `303` | Por enquanto | Sempre `GET` |
| `307` | Por enquanto | Mantém o método |
| `308` | Para sempre | Mantém o método |

O `303` é o certo **depois de um [formulário](/conceitos/formularios-no-express)**: a pessoa cai numa página comum, e recarregar não envia tudo de novo. Cuidado com `301` e `308`: o navegador **guarda** a resposta, e desfazer é difícil.

## O destino não pode vir do cliente

Depois do login, é comum voltar para `?voltar=/perfil`. Se você repassa o valor sem olhar, alguém manda um link do **seu** site que termina no site **dele**:

```ts voltar.ts
const PERMITIDOS = ['/perfil', '/emprestimos']

export function destinoSeguro(valor: unknown): string {
  return PERMITIDOS.find((caminho) => caminho === valor) ?? '/'
}
```

Use uma **lista do que pode**. Conferir se “começa com barra” não basta: `//golpe.example` começa com barra e leva para fora.

> [!atencao] O número precisa ser inteiro
>
> `res.status('404')`, com aspas, lança um erro no Express 5. Na versão 4 passava. Se o valor vem de uma variável, garanta que é número.
