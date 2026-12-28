> [!definicao]
>
> Uma **rota nomeada** tem um apelido fixo. Você pede o endereço pelo apelido com **`urlFor`**, e o Adonis monta o texto. Se o endereço mudar, o apelido continua.

> [!analogia] Os contatos do celular
>
> Você toca em “Mãe” e o telefone disca. Quando ela troca de número, você atualiza **um** contato, e todas as ligações continuam certas. Quem anotou o número em dez papéis vai ligar errado em nove. O nome da rota é o contato.

```animacao
contatos-do-celular-adonisjs
```

## Dar o nome e usar

```ts start/routes.ts
router.get('/quartos/:id', ({ params }) => params).as('quartos.show')
router.get('/quartos', () => 'lista').as('quartos.index')
```

Em qualquer outro ponto do código, peça o endereço pelo nome:

```ts start/routes.ts
import { urlFor } from '@adonisjs/core/services/url_builder'

router.get('/exemplos', () => [
  urlFor('quartos.show', { id: 3 }),
  urlFor('quartos.show', [3]),
  urlFor('quartos.index', [], { qs: { pagina: 2, ordem: 'nome' } }),
])
```

```bash
curl http://localhost:3333/exemplos
```

```json
["/quartos/3", "/quartos/3", "/quartos?pagina=2&ordem=nome"]
```

Os parâmetros podem ir por nome ou por posição. O `qs` é a parte depois do `?`.

Quando a rota usa um [controller](/conceitos/controllers-do-adonis), o nome sai sozinho: `QuartosController` com o método `show` vira `quartos.show`.

## O editor conhece os nomes

O Adonis lê as suas rotas e gera um arquivo de tipos. Escreva um nome que não existe e o projeto **não compila**:

```ts rascunho.ts
import { urlFor } from '@adonisjs/core/services/url_builder'

console.log(urlFor('quartos.shwo', { id: 3 }))
```

```bash
npx tsc --noEmit
```

```text O erro
rascunho.ts(3,20): error TS2345: Argument of type '["quartos.shwo", { id: number; }]' is not assignable to parameter of type '[identifier: "quartos.show" | "quartos.index" | "auth.new_account.store" | "auth.access_tokens.store" | "profile.profile.show" | "profile.access_tokens.destroy", params?: {} | [] | undefined, options?: URLOptions | undefined] | [identifier: ...]'.
```

O link quebrado aparece no seu editor, e não na tela do hóspede. Se um nome novo não for reconhecido, rode `node ace codegen`.

## Nos redirecionamentos

```ts start/routes.ts
router.get('/promocao', ({ response }) => {
  return response.redirect().toRoute('quartos.show', { id: 1 })
})
```

```bash
curl -o /dev/null -w '%{http_code} %{redirect_url}' http://localhost:3333/promocao
```

```text Saída
302 http://localhost:3333/quartos/1
```

## Links assinados

Pense no link “cancelar minha reserva” que vai por e-mail. Se for só `/cancelar/41`, qualquer um troca para `/cancelar/42`. O **link assinado** leva junto um código calculado com a chave secreta do projeto:

```ts start/routes.ts
import { signedUrlFor } from '@adonisjs/core/services/url_builder'

router
  .get('/cancelar/:id', ({ request, params, response }) => {
    if (!request.hasValidSignature()) {
      return response.forbidden({ erro: 'Link inválido ou vencido' })
    }
    return { cancelada: params.id }
  })
  .as('reservas.cancelar')

router.get('/link', () => {
  return signedUrlFor('reservas.cancelar', { id: 41 }, { expiresIn: '2 days' })
})
```

```bash
LINK=$(curl http://localhost:3333/link)
curl "http://localhost:3333$LINK"
curl "http://localhost:3333${LINK/41/42}"
```

```text Saída
{"cancelada":"41"}
{"erro":"Link inválido ou vencido"}
```

O link original passou. Trocar 41 por 42 quebrou a assinatura. O `expiresIn` põe um prazo.

> [!sim] Use link assinado
>
> Cancelar inscrição, confirmar e-mail, baixar um arquivo por tempo limitado.

> [!nao] Não é segredo
>
> Quem recebe o link pode encaminhá-lo, e o conteúdo dele é legível. Ele prova que **você** criou o endereço, não quem está clicando.

> [!atencao] No e-mail, o endereço é completo
>
> O `urlFor` devolve só o caminho, como `/quartos/3`. Fora do site, passe `prefixUrl: appUrl`, com o `appUrl` de `#config/app`. Num comando do terminal ou numa fila, as rotas ainda não foram montadas: chame `router.commit()` antes, com o `router` de `@adonisjs/core/services/router`. Em projetos antigos você verá `router.makeUrl`: ele ainda existe, mas está marcado como obsoleto.
