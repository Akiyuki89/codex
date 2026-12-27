> [!definicao]
>
> O navegador só deixa uma página **ler** respostas do próprio endereço. Se o site está em `loja.padaria.test` e a API em `api.padaria.test`, são origens diferentes. O **CORS** é o conjunto de cabeçalhos com que a API diz: "este site eu conheço, pode deixar".

> [!analogia] A lista de convidados
>
> Na porta da festa, o segurança tem uma **lista**. Quem dá a lista é o dono da casa, e quem confere é o segurança. No CORS, o seu servidor escreve a lista e o **navegador** é o segurança. Quem entra pela janela, como o `curl`, não passa por ele.

```animacao
lista-de-convidados-fastify
```

## Dar a lista

```bash
npm install @fastify/cors
```

```ts servidor.ts
import cors from '@fastify/cors'
import Fastify from 'fastify'

const app = Fastify()
app.register(cors, {
  origin: ['https://loja.padaria.test', 'http://localhost:5173'],
})

app.get('/produtos', async () => ['Sonho'])
app.delete('/produtos/:id', async () => ({ ok: true }))

await app.listen({ port: 3000 })
```

```bash
curl -i -H 'origin: https://loja.padaria.test' http://localhost:3000/produtos
curl -i -H 'origin: https://outro.test' http://localhost:3000/produtos
```

```http
HTTP/1.1 200 OK
access-control-allow-origin: https://loja.padaria.test
["Sonho"]
HTTP/1.1 200 OK
["Sonho"]
```

A origem é o protocolo, o nome e a porta juntos: `http://localhost:5173` e `http://localhost:3000` são duas.

Repare no segundo pedido: a resposta **veio**, com os dados. Só faltou o cabeçalho. O navegador recebe, vê que falta e não entrega à página. É por isso que o erro aparece no console do navegador, e não no log do servidor.

## A pergunta antes do pedido

Para pedidos que mudam coisas, o navegador pergunta antes, com o método `OPTIONS`. É o [preflight](/conceitos/preflight):

```bash
curl -i -X OPTIONS -H 'origin: https://loja.padaria.test' -H 'access-control-request-method: DELETE' http://localhost:3000/produtos/1
```

```http
HTTP/1.1 204 No Content
access-control-allow-origin: https://loja.padaria.test
access-control-allow-methods: GET,HEAD,POST
```

O `DELETE` **não está** na resposta, e o navegador vai barrar. O padrão do plugin é só `GET,HEAD,POST`. Quem vem do Express estranha, porque lá o pacote `cors` já libera `PUT`, `PATCH` e `DELETE`. Diga o que usa:

```ts
app.register(cors, {
  origin: ['https://loja.padaria.test'],
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
  maxAge: 600,
})
```

O `maxAge` deixa o navegador lembrar da resposta por dez minutos e poupa uma pergunta a cada clique.

## Com cookies

| Precisa | No servidor | No navegador |
| --- | --- | --- |
| Enviar cookie para outra origem | `credentials: true` | `fetch(url, { credentials: 'include' })` |
| Ler um cabeçalho seu na página | `exposedHeaders: ['x-total']` | `resposta.headers.get('x-total')` |

Com `credentials`, o navegador não aceita `*`. A origem tem de vir por extenso.

> [!nao] origin: true com credentials
>
> O valor `true` repete qualquer origem que perguntar. Somado a `credentials`, **qualquer site** pode ler os dados de quem estiver logado na sua API. Numa expressão regular, o perigo é parecido: sem `^` e `$`, o endereço `https://padaria.test.ladrao.test` passa.

## Quando o erro engana

Se a rota falha antes do CORS, a resposta sai sem o cabeçalho, e o navegador acusa CORS quando o problema era outro. Abra a aba de rede e olhe o **status** primeiro. O plugin entra no `onRequest`, então registre-o antes dos outros que podem recusar o pedido, como a [autenticação](/conceitos/fastify-auth).

> [!sim] Sem CORS nenhum
>
> Se o site e a API respondem no **mesmo endereço**, com a API em `/api`, não há origem cruzada nem configuração. Um [proxy reverso](/conceitos/proxy-reverso-no-fastify) faz isso em produção, e o Vite faz na sua máquina.

> [!atencao] O que o CORS não faz
>
> Ele não impede ninguém de **chamar** a API. Um script, um aplicativo ou outro servidor nem perguntam. Quem decide acesso é a [autorização](/conceitos/autorizacao-no-fastify).
