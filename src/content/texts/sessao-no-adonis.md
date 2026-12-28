> [!definicao]
>
> A **sessão** é a memória que o servidor mantém sobre um visitante entre um pedido e outro. Um **cookie** é um bilhete que o navegador guarda e devolve em todo pedido. A sessão usa um cookie para reconhecer a pessoa.

> [!analogia] A costureira
>
> Na primeira visita, ela anota as suas medidas e entrega um **canhoto com um número**. Na volta, você mostra o canhoto e ela acha a sua ficha. Você não carrega as medidas, só o número. E um recado preso na roupa, “pronto na sexta”, você lê uma vez e joga fora: é a mensagem flash.

```animacao
costureira-adonisjs
```

## Guardar e ler

```ts start/routes.ts
router.get('/favoritar/:id', ({ params, session, response }) => {
  const favoritos: string[] = session.get('favoritos', [])
  session.put('favoritos', [...new Set([...favoritos, params.id])])
  session.flash('success', 'Quarto favoritado')
  return response.redirect('/favoritos')
})

router.get('/favoritos', ({ session }) => ({
  recado: session.flashMessages.get('success', null),
  favoritos: session.get('favoritos', []),
}))
```

O `-c` do `curl` guarda os cookies num arquivo, e o `-b` manda de volta. É o que o navegador faz sozinho:

```bash
curl -L -c pote.txt -b pote.txt http://localhost:3333/favoritar/2
curl -c pote.txt -b pote.txt http://localhost:3333/favoritos
curl http://localhost:3333/favoritos
```

```text Saída
{"recado":"Quarto favoritado","favoritos":["2"]}
{"recado":null,"favoritos":["2"]}
{"recado":null,"favoritos":[]}
```

- Na primeira, o recado apareceu depois do redirecionamento.
- Na segunda, o recado sumiu e o favorito ficou. O **flash** dura um pedido.
- Na terceira, sem o cookie, o servidor não conhece ninguém.

| Método | Faz |
| --- | --- |
| `session.put(chave, valor)` | Guarda |
| `session.get(chave, padrao)` | Lê |
| `session.pull(chave)` | Lê e apaga |
| `session.increment(chave)` | Soma um |
| `session.forget(chave)` / `clear()` | Apaga uma, ou tudo |
| `session.regenerate()` | Troca o número do canhoto |

## Onde os dados ficam

A variável `SESSION_DRIVER` decide:

| Lugar | Quando usar |
| --- | --- |
| `cookie` | Padrão do kit. Os dados vão **cifrados** no navegador, até 4 KB |
| `database` | Já existe um banco e você quer encerrar sessões à distância |
| `redis` | Muitos acessos e vários servidores |
| `file` | Um servidor só |
| `memory` | Só nos testes |

> [!nao] Quatro kilobytes é pouco
>
> Com o `cookie`, o que passa do limite se perde sem avisar. Guarde **ids**, e não objetos inteiros. O carrinho é `[2, 7]`, e os quartos ficam no banco.

## Cookies na mão

Para algo sem ligação com a sessão, como o tema da tela:

```ts start/routes.ts
router.get('/tema/:cor', ({ params, response }) => {
  response.cookie('tema', params.cor, { maxAge: '365 days' })
  return 'ok'
})

router.get('/tema', ({ request }) => request.cookie('tema', 'claro'))
```

```bash
curl -c pote.txt http://localhost:3333/tema/escuro
curl -b pote.txt http://localhost:3333/tema
curl -b 'tema=hackeado' http://localhost:3333/tema
```

```text Saída
ok
escuro
claro
```

A última resposta ensina muito. O cookie foi inventado à mão, sem a **assinatura**, e o Adonis o tratou como inexistente. Os três tipos:

| Escrever | A pessoa consegue ler? | Consegue mudar? |
| --- | --- | --- |
| `response.cookie` | Sim | Não |
| `response.encryptedCookie` | Não | Não |
| `response.plainCookie` | Sim | **Sim** |

O kit marca os cookies com `httpOnly`, que esconde do JavaScript da página, e com `secure` em produção, que exige HTTPS.

> [!sim] O que vai na sessão
>
> Quem está logado, a página para onde voltar, o passo de um cadastro em etapas.

> [!nao] O que não vai
>
> Dados que precisam sobreviver. A sessão do kit expira em duas horas sem uso.

> [!atencao] Trocar o canhoto no login
>
> Se alguém plantou um número de sessão no seu navegador antes do login, ele entraria junto com você. Trocar o número resolve. O `auth` do Adonis já faz isso; se você montar um login próprio, chame `session.regenerate()`.
