> [!definicao]
>
> Um **grupo** reúne rotas e aplica a todas elas o mesmo **prefixo**, o mesmo **middleware** ou o mesmo começo de **nome**.

> [!analogia] A caixa da mudança
>
> Em dia de mudança, ninguém escreve “cozinha” em cada prato. Os pratos vão numa caixa, e a **etiqueta** vai na caixa. Quem carrega lê uma vez e leva tudo para o lugar certo. Se a caixa for frágil, o aviso vale para tudo o que está dentro.

```animacao
caixa-de-mudanca-adonisjs
```

## Sem grupo, tudo se repete

```ts
router.get('/api/v1/quartos', listar).use(middleware.auth())
router.post('/api/v1/quartos', criar).use(middleware.auth())
router.get('/api/v1/reservas', reservas).use(middleware.auth())
```

Esquecer o `auth` em uma linha deixa uma porta aberta. E mudar `v1` para `v2` pede três edições.

## Com grupo

```ts start/routes.ts
import { middleware } from '#start/kernel'

router
  .group(() => {
    router.get('/quartos', () => 'lista de quartos').as('quartos')
    router.get('/reservas', () => 'lista de reservas').as('reservas')
  })
  .prefix('/painel')
  .as('painel')
  .use(middleware.auth())
```

```bash
node ace list:routes
```

```text Saída
METHOD ROUTE .................................................................... HANDLER MIDDLEWARE
GET    /painel/quartos (painel.quartos) ......................................... closure       auth
GET    /painel/reservas (painel.reservas) ....................................... closure       auth
```

O endereço, o nome e o middleware saíram da etiqueta do grupo. Agora teste sem estar logado:

```bash
curl -o /dev/null -w '%{http_code}' http://localhost:3333/painel/quartos
```

```text Saída
401
```

**401**: o pedido parou na porta. O [middleware](/conceitos/middleware-do-adonis) `auth` já vem no kit.

## Um grupo dentro do outro

As regras se somam de fora para dentro. É assim que o próprio kit monta a API:

```ts start/routes.ts
router
  .group(() => {
    router
      .group(() => {
        router.get('/resumo', () => 'resumo do mês')
      })
      .prefix('/relatorios')

    router.get('/ajuda', () => 'telefone da recepção')
  })
  .prefix('/interno')
```

O resultado são dois endereços: `/interno/relatorios/resumo` e `/interno/ajuda`.

## A ordem do middleware

Quando o grupo e a rota têm middleware, o do **grupo** roda primeiro:

```ts start/routes.ts
router
  .group(() => {
    router
      .get('/ordem', () => {
        console.log('3. a rota')
        return 'ok'
      })
      .use((_, next) => {
        console.log('2. o middleware da rota')
        return next()
      })
  })
  .use((_, next) => {
    console.log('1. o middleware do grupo')
    return next()
  })
```

```text No terminal do servidor
1. o middleware do grupo
2. o middleware da rota
3. a rota
```

## Por domínio

O `.domain('admin.pousada.com')` faz o grupo atender só aquele endereço. Com `.domain(':cliente.pousada.com')`, o pedaço que muda chega em `ctx.subdomains.cliente`. É a base de sistemas com um subdomínio por cliente.

> [!sim] Um grupo por público
>
> Rotas abertas num grupo, rotas de hóspede em outro, rotas da gerência em um terceiro. Assim, dá para ler o arquivo e saber quem entra onde.

> [!nao] Não aninhe demais
>
> Com três ou quatro níveis, ninguém descobre o endereço final só olhando. Use `node ace list:routes` ou separe em arquivos.

> [!atencao] Um arquivo por assunto
>
> O `start/routes.ts` pode importar outros: crie `start/rotas/reservas.ts` e escreva `import '#start/rotas/reservas'` no principal. Cada arquivo importa o `router` e registra as suas.
