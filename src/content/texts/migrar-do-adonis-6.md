> [!definicao]
>
> **Migrar** é levar um projeto de uma versão para a seguinte. Da 6 para a 7, o jeito de programar é o mesmo. Mudam as ferramentas em volta, alguns nomes e a configuração da criptografia.

> [!analogia] O celular novo
>
> As fotos e os contatos vão junto. O jeito de usar é quase igual. Mas o **carregador antigo não encaixa**, dois ícones mudaram de lugar, e é bom conferir se as mensagens vieram **antes** de apagar o aparelho velho.

```animacao
celular-novo-adonisjs
```

## Antes de começar

- **Node 24** ou mais novo, na sua máquina, nos testes e no servidor.
- Tudo guardado no Git, e os testes passando na versão 6.
- Uma cópia do banco. Não porque o banco mude, mas por causa da `APP_KEY`.

## A troca que pode custar dados

A versão 7 criptografa em outro formato. O que a 6 trancou, como cookies e campos no banco, só abre com o driver `legacy`:

```ts config/encryption.ts
import env from '#start/env'
import { defineConfig, drivers } from '@adonisjs/core/encryption'

const encryptionConfig = defineConfig({
  default: 'gcm',
  list: {
    gcm: drivers.aes256gcm({ id: 'gcm', keys: [env.get('APP_KEY')] }),
    legacy: drivers.legacy({ keys: [env.get('APP_KEY')] }),
  },
})

export default encryptionConfig

declare module '@adonisjs/core/types' {
  export interface EncryptorsList extends InferEncryptors<typeof encryptionConfig> {}
}
```

O guia oficial sugere começar com o `legacy` como **padrão**, e nada quebra. Depois, com calma, leia cada campo com um e grave com o outro:

```ts app/services/trocar_cofre.ts
import encryption from '@adonisjs/core/services/encryption'

export function trocarCofre(antigo: string) {
  const valor = encryption.use('legacy').decrypt(antigo)
  return valor === null ? null : encryption.encrypt(valor)
}
```

Os **hashes de senha** não mudam. Ninguém precisa trocar a senha.

## O que muda de nome

| Na 6 | Na 7 |
| --- | --- |
| `ts-node-maintained` no `ace.js` | `@poppinss/ts-exec` |
| `router.makeUrl(...)` | `urlFor(...)`. O antigo ainda funciona, mas vai sair |
| `route(...)` no Edge | `urlFor(...)` |
| `Request` e `Response`, em macros | `HttpRequest` e `HttpResponse` |
| `flashMessages.get('errors.email')` | `flashMessages.get('inputErrorsBag.email')` |
| `onBuildStarting`, em `hooks` | `buildStarting` |
| `*.spec(.ts\|.js)`, nas suítes | `*.spec.{ts,js}` |
| `cuid()`, `getDirname()` | UUID e `import.meta.dirname` |

O `youch` agora é instalado por você, como dependência de desenvolvimento.

## O que muda de comportamento

- **Nomes de rota automáticos.** Toda rota com controller ganha um. Duas rotas no mesmo método colidem: dê nome às duas.
- **`request.all()`** agora traz também os arquivos.
- **Páginas de erro** não são mais enviadas a quem pede JSON.
- **O `shutdown`** roda na ordem inversa.
- **Bouncer** acha as policies sozinho. O `app/policies/main.ts` sai.
- **Inertia** foi refeito, sobre o Inertia 3. É a parte mais trabalhosa.

## O caminho

1. Crie um projeto novo na 7, ao lado, só para **comparar** os arquivos de configuração.
2. Atualize os pacotes `@adonisjs/*` todos juntos.
3. Troque o `ace.js`, os `hooks` do `adonisrc.ts` e o `config/encryption.ts`.
4. Rode `node ace codegen`, depois `npm run typecheck`. O TypeScript aponta o resto.
5. Rode os testes, publique em um ambiente de prova e confira o login de quem **já estava** logado.

## E da versão 5?

Aí é outra viagem. Da 5 para a 6, quase tudo mudou de forma:

| Na 5 | Da 6 em diante |
| --- | --- |
| `import Route from '@ioc:Adonis/Core/Route'` | `import router from '@adonisjs/core/services/router'` |
| CommonJS | Módulos ES |
| `.adonisrc.json` | `adonisrc.ts` |
| `App/Models/User` | `#models/user` |
| `schema.create`, do validador próprio | VineJS |
| Arquivos em `UserController.ts` | `user_controller.ts` |

Não há salto direto recomendado: vá para a 6, estabilize, e siga. Em um projeto grande, vale pôr o novo ao lado e mover um pedaço por vez, com os dois no mesmo banco.

> [!nao] Lido na internet, válido na 5
>
> Muito tutorial ainda é da versão 5. Se você vir `@ioc:` ou `Route.get` com R maiúsculo, o texto é antigo. Confira a data e a versão antes de copiar.

> [!sim] Migre sem mudar mais nada
>
> Nada de aproveitar para renomear pastas ou trocar o banco. Se algo quebrar, você quer ter **um** suspeito.

> [!atencao] Por que vale a pena
>
> Os [tipos](/conceitos/cliente-tipado-do-adonis) do banco, das rotas e das telas passam a ser gerados. Um nome errado, que na 6 aparecia só ao usar, na 7 o editor sublinha na hora.
