> [!definicao]
>
> Uma **restrição** (*constraint*) é uma **condição extra** para a rota valer. Com ela, duas rotas podem ter o mesmo método e o mesmo endereço, e um dado do pedido, como um cabeçalho, escolhe qual das duas responde.

> [!analogia] O ingresso do teatro
>
> Todos vão à mesma sala, na mesma rua, na mesma hora. Na entrada, o funcionário olha o **ingresso**: plateia vai para a esquerda, camarote sobe a escada. O endereço do teatro não mudou. O que separa as pessoas é o que está escrito no papel que cada uma traz.

```animacao
ingresso-do-teatro-fastify
```

## Duas versões, um endereço

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

app.get('/produtos', { constraints: { version: '1.2.0' } }, async () => {
  return ['Pão francês']
})

app.get('/produtos', { constraints: { version: '2.0.0' } }, async (request, reply) => {
  reply.header('vary', 'Accept-Version')
  return [{ nome: 'Pão francês', centavos: 90 }]
})

await app.listen({ port: 3000 })
```

O cliente diz qual quer no cabeçalho `Accept-Version`:

```bash
curl -H 'accept-version: 1.x' http://localhost:3000/produtos
curl -H 'accept-version: 2.x' http://localhost:3000/produtos
```

```json
["Pão francês"]
[{"nome":"Pão francês","centavos":90}]
```

A rota declara a versão **completa**, com três números. O cliente pode pedir uma faixa: `2.x` leva a maior `2` que existir, e `1.2.x`, a maior `1.2`.

E sem o cabeçalho?

```bash
curl http://localhost:3000/produtos
```

```json
{"message":"Route GET:/produtos not found","error":"Not Found","statusCode":404}
```

Dá 404, porque não há rota **sem** versão. Para ter um padrão, registre também uma rota comum no mesmo endereço.

## Separar por domínio

Um servidor só pode atender a loja e o painel, cada um no seu nome:

```ts dominios.ts
import Fastify from 'fastify'

const app = Fastify()

app.get('/', { constraints: { host: 'painel.padaria.example' } }, async () => 'painel')
app.get('/', { constraints: { host: /^(www\.)?padaria\.example$/ } }, async () => 'loja')

const painel = await app.inject({ url: '/', headers: { host: 'painel.padaria.example' } })
const loja = await app.inject({ url: '/', headers: { host: 'www.padaria.example' } })
const outro = await app.inject({ url: '/', headers: { host: 'localhost' } })

console.log(painel.body, loja.body, outro.statusCode)
```

```bash
node dominios.ts
```

```text
painel loja 404
```

O `app.inject` faz um pedido de mentira, sem rede. É o recurso dos [testes](/conceitos/testes-no-fastify), e serve bem para experimentar.

> [!nao] Domínio não é segurança
>
> O cabeçalho `Host` é escrito por quem faz o pedido. Qualquer pessoa pode mandar `Host: painel.padaria.example`. Use a restrição para **organizar**, e proteja o painel com [login](/conceitos/login-no-fastify).

## A sua própria condição

Dá para criar outras. Esta separa por tipo de cliente, lido de um cabeçalho:

```ts propria.ts
import Fastify from 'fastify'

const app = Fastify()

app.addConstraintStrategy({
  name: 'cliente',
  storage() {
    const rotas = new Map()
    return {
      get: (valor) => rotas.get(valor) ?? null,
      set: (valor, rota) => rotas.set(valor, rota),
    }
  },
  deriveConstraint: (req) => req.headers['x-cliente'],
  validate() {},
  mustMatchWhenDerived: false,
})

app.get('/precos', { constraints: { cliente: 'atacado' } }, async () => 'caixa com 100')
app.get('/precos', async () => 'por unidade')

const atacado = await app.inject({ url: '/precos', headers: { 'x-cliente': 'atacado' } })
const comum = await app.inject('/precos')
console.log(atacado.body, '|', comum.body)
```

```bash
node propria.ts
```

```text
caixa com 100 | por unidade
```

O `storage` guarda as rotas por valor, e o `deriveConstraint` diz de onde tirar o valor em cada pedido.

## Vale a pena?

| | Versão no endereço | Versão no cabeçalho |
| --- | --- | --- |
| Exemplo | `/v2/produtos` | `Accept-Version: 2.x` |
| Testar no navegador | Basta digitar | Precisa de ferramenta |
| Aparece nos logs | Sim | Só se você anotar |
| Endereço estável | Não | Sim |

> [!sim] Na dúvida, comece pelo endereço
>
> [Prefixos](/conceitos/prefixos-de-rota-no-fastify) são visíveis e não pesam no roteador. A documentação avisa que restrições podem deixar a busca de rotas mais lenta.

> [!atencao] O cache no meio do caminho
>
> Um intermediário que guarda respostas só olha o endereço. Sem o cabeçalho `Vary: Accept-Version`, ele pode entregar a versão 1 a quem pediu a 2. Todo dado que muda a resposta precisa aparecer no [Vary](/conceitos/cache-e-compressao-no-fastify).
