> [!definicao]
>
> Uma **rota** é uma combinação de **método HTTP** e **endereço** ligada a uma função. Quando chega um pedido com aquele par, a função roda e o que ela devolve vira a resposta.

> [!analogia] As placas da trilha
>
> Na entrada da mata há placas: “cachoeira, à esquerda”, “mirante, à direita”. Quem chega lê a placa e vai para o lugar certo. Uma placa não leva a dois lugares, e quem procura um nome que não está em placa nenhuma volta para a entrada. O arquivo de rotas é o conjunto de placas do seu sistema.

```animacao
placas-da-trilha-adonisjs
```

## A primeira rota

As rotas moram em `start/routes.ts`:

```ts start/routes.ts
import router from '@adonisjs/core/services/router'
import Quarto from '#models/quarto'

router.get('/quartos', async () => {
  return Quarto.query().select('id', 'nome').orderBy('nome')
})

router.post('/quartos', async ({ request, response }) => {
  const quarto = await Quarto.create(request.only(['nome', 'capacidade', 'diariaCentavos']))
  return response.created({ id: quarto.id })
})
```

O endereço é o mesmo nas duas. O método muda a intenção: `GET` lê, `POST` cria.

```bash
curl http://localhost:3333/quartos
```

```json
[
  { "id": 3, "nome": "Araucária" },
  { "id": 2, "nome": "Ipê" },
  { "id": 1, "nome": "Jatobá" },
  { "id": 4, "nome": "Pitanga" }
]
```

```bash
curl -X POST http://localhost:3333/quartos \
  -H 'content-type: application/json' \
  -d '{"nome":"Cedro","capacidade":2,"diariaCentavos":21000}'
```

```json
{ "id": 5 }
```

O segundo exemplo ainda **confia** em quem mandou. A [validação](/conceitos/validacao-no-adonis) resolve isso.

## Os métodos

| Método | Para | No código |
| --- | --- | --- |
| `GET` | Ler | `router.get` |
| `POST` | Criar ou mandar fazer | `router.post` |
| `PUT` | Trocar por inteiro | `router.put` |
| `PATCH` | Mudar uma parte | `router.patch` |
| `DELETE` | Apagar | `router.delete` |
| `QUERY` | Buscar com filtros no corpo | `router.query` |

O `QUERY` é novo no HTTP: ele lê, como o GET, mas aceita um corpo. É útil quando o filtro não cabe no endereço. O `router.any` atende os métodos comuns de uma vez, e o [HTTP](/conceitos/http) explica cada um com calma.

## O que a função pode devolver

```ts start/routes.ts
router.get('/texto', () => 'Bom dia')
router.get('/html', () => '<h1>Bom dia</h1>')
router.get('/dados', () => ({ hora: 'manhã' }))
router.get('/antigo', ({ response }) => response.redirect('/texto'))
```

```bash
for r in texto html dados antigo; do
  curl -o /dev/null -w "$r: %{http_code} %{content_type}\n" http://localhost:3333/$r
done
```

```text Saída
texto: 200 text/plain; charset=utf-8
html: 200 text/html; charset=utf-8
dados: 200 application/json; charset=utf-8
antigo: 302 text/plain; charset=utf-8
```

O Adonis olha para o valor e escolhe o tipo da resposta. Os detalhes estão em [response](/conceitos/response-do-adonis).

## Ver todas as rotas

```bash
node ace list:routes
```

```text Saída (parte)
METHOD ROUTE .................................................................... HANDLER MIDDLEWARE
GET    /quartos ................................................................. closure
POST   /quartos ................................................................. closure
GET    /texto ................................................................... closure
GET    /dados ................................................................... closure
```

A palavra `closure` quer dizer que a rota usa uma função solta. Quando o projeto cresce, essa coluna passa a mostrar o [controller](/conceitos/controllers-do-adonis).

## Quando não há placa

```bash
curl -X DELETE http://localhost:3333/quartos
```

```json Resposta (só dois campos)
{
  "message": "Cannot DELETE:/quartos",
  "code": "E_ROUTE_NOT_FOUND"
}
```

O endereço existe, mas não com `DELETE`. Para o Adonis, isso também é um **404**. Em desenvolvimento, a resposta traz ainda o caminho do erro no código; em produção, só a mensagem.

> [!sim] Endereços
>
> Use substantivo no plural e letras minúsculas: `/quartos`, `/reservas`. O método já diz a ação.

> [!nao] Evite
>
> `/criarQuarto` e `/deletarQuarto`. São dois endereços para a mesma coisa.

> [!atencao] A mesma rota duas vezes
>
> Registrar `GET /quartos` duas vezes impede a aplicação de ligar, com a mensagem `Duplicate route found`. É melhor assim: um erro na partida é mais fácil de achar do que uma rota que nunca responde.
