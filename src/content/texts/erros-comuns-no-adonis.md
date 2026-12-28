> [!definicao]
>
> Esta página é uma lista de **sintomas**. Ache a mensagem que apareceu para você, veja a causa mais provável e o conserto. As mensagens foram copiadas de um projeto na versão 7.

> [!analogia] Os barulhos do carro
>
> O mecânico experiente ouve e já desconfia: “assobio na partida é **correia**, batida no buraco é **bucha**”. Ele não desmonta o motor. O barulho não é o defeito, é a **pista**. A mensagem de erro é o barulho do seu programa.

```animacao
barulhos-do-carro-adonisjs
```

## Ao ligar

| Aparece | É | Conserto |
| --- | --- | --- |
| `Missing environment variable "X"` | Falta no `.env` | Copie do `.env.example`. Veja [configuração](/conceitos/configuracao-no-adonis) |
| `Cannot find module '#...'` | Nome de arquivo ou apelido errado | Arquivos em `snake_case`. Confira `imports` no `package.json` |
| O servidor abre em outra porta | A 3333 está em uso | Feche o outro, ou mude o `PORT` |
| Erro ao ler sintaxe, em um projeto recém-baixado | Node antigo | A versão 7 pede o 24 |

## No pedido

| Aparece | É | Conserto |
| --- | --- | --- |
| `Cannot GET:/quartos` | Rota não existe, ou o verbo é outro | `node ace list:routes` |
| `Row not found` | `findOrFail` não achou | É um 404 correto. Confira o id |
| `no such table`, ou `relation ... does not exist` | A migration não rodou | `node ace migration:run` |
| Voltou para a página sem salvar | [CSRF](/conceitos/shield-no-adonis) ou validação | Mostre os erros na tela; ponha `csrfField()` |
| `blocked by CORS policy` | O navegador barrou | A lista em [`config/cors.ts`](/conceitos/cors-no-adonis) |
| 200 com o corpo vazio | Faltou `await`, `return` ou `next()` | Veja abaixo |

## O await que faltou

```ts start/routes.ts
import User from '#models/user'

router.get('/sem-await', async () => {
  const pessoas = User.all()
  return { pessoas }
})

router.get('/sem-return', async () => {
  await User.all()
})
```

```bash
curl -w ' <- %{http_code}\n' http://localhost:3333/sem-await
curl -w ' <- %{http_code}\n' http://localhost:3333/sem-return
```

```text Nenhum erro, e nenhum dado
{"pessoas":{}} <- 200
 <- 200
```

Na primeira, você enviou a **promessa**, e não o resultado. Em JSON, uma promessa vira `{}`. Na segunda, a consulta foi feita e jogada fora.

## O contêiner reclamou

```ts app/controllers/precos_controller.ts
import { inject } from '@adonisjs/core'
import type Precos from '#services/precos'

@inject()
export default class PrecosController {
  constructor(private precos: Precos) {}

  async index() {
    return { total: this.precos.total() }
  }
}
```

```text Com import type, e depois sem o @inject()
Cannot inject "[Function: Object]" in "[class PrecosController]"
Cannot construct "[class TotaisController]" class. Container is not able to resolve its dependencies. Did you forget to use @inject() decorator?
```

- `Cannot inject "[Function: Object]"`: o `import type` apagou a classe. Tire o `type`.
- `Cannot construct ... Did you forget to use @inject()`: faltou o decorador em cima da classe.

## Mudei e nada mudou

- Alterou uma migration que **já rodou**? Ela não roda de novo. Crie outra, ou, em desenvolvimento, use `node ace migration:fresh --seed`.
- O editor não conhece a rota ou a coluna nova? Rode `node ace codegen`, ou deixe o `npm run dev` ligado.
- Alterou o `.env`? O servidor precisa reiniciar.
- Em produção, você fez o `build` de novo?

> [!nao] Consertar com `any` ou `// @ts-ignore`
>
> O erro de tipo sumiu, e o defeito não. No Adonis, muitos tipos são **gerados** do banco e das rotas. Se um deles reclama, quase sempre ele sabe de algo que você ainda não viu.

> [!sim] Como ler uma pilha de erro
>
> Pule as linhas de `node_modules`. A primeira que aponta para um arquivo **seu** é onde começar. O Youch, no navegador, já faz isso e mostra o trecho.

> [!atencao] Peça ajuda com o que importa
>
> A mensagem inteira, a saída de `node ace about` ou as versões do `package.json`, e o menor código que repete o problema. Metade das vezes, montar esse exemplo já mostra a causa.
