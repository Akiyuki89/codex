> [!definicao]
>
> Um **teste de navegador** abre um Chrome, um Firefox ou um Safari de verdade e usa o seu site: visita, digita, clica e lê o resultado. No Adonis, o Japa faz isso com o **Playwright**, da Microsoft.

> [!analogia] O test-drive
>
> A ficha do carro diz tudo: motor, freio, porta-malas. Ainda assim, antes de comprar, você **dá uma volta**. É ali que descobre que o banco range e que a marcha à ré não engata. Você não faz isso com cada parafuso. Faz com o carro montado, no caminho de casa.

```animacao
test-drive-adonisjs
```

## Preparar

Os kits com páginas já trazem a suíte `browser`. Falta baixar os navegadores, uma vez:

```bash
npx playwright install chromium
```

> [!nao] A sessão nos testes
>
> Se o seu `.env.test` não tiver `SESSION_DRIVER=memory`, acrescente. Sem isso, o `loginAs` do navegador não funciona.

## O caminho do login

```ts tests/browser/login.spec.ts
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'

const bia = { fullName: 'Bia Lima', email: 'bia@pousada.test', password: 'so-para-treino' }

test.group('Login', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('entra e chega ao painel', async ({ visit, route }) => {
    await User.create(bia)

    const page = await visit(route('session.create'))
    await page.getByLabel('Email').fill(bia.email)
    await page.getByLabel('Password').fill(bia.password)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await page.assertPath('/dashboard')
  })

  test('quem já entrou vai direto', async ({ visit, browserContext }) => {
    await browserContext.loginAs(await User.create(bia))

    const page = await visit('/dashboard')
    await page.assertPath('/dashboard')
  })

  test('quem não entrou é barrado', async ({ visit }) => {
    const page = await visit('/dashboard')
    await page.assertPath('/login')
  })
})
```

```bash
node ace test browser
```

```text Saída
browser / Login (tests/browser/login.spec.ts)
  ✔ entra e chega ao painel (263.25ms)
  ✔ quem já entrou vai direto (70.83ms)
  ✔ quem não entrou é barrado (73.16ms)
 PASSED
Tests  3 passed (3)
```

O primeiro teste passa pela tela de verdade. O segundo entra pelo atalho, porque o login já foi testado.

## Achar as coisas na página

| Prefira | Porque |
| --- | --- |
| `getByLabel('Email')` | É o que a pessoa lê, e exige um rótulo de verdade |
| `getByRole('button', { name: 'Entrar' })` | Confere que é um botão para todos |
| `getByText('Reserva feita')` | O texto que confirma |
| `locator('.btn-2 > span')` | Último caso: quebra quando o visual muda |

De quebra, os três primeiros só funcionam em uma página **acessível**.

## Sem pausas fixas

Não escreva “espere dois segundos”. Os comandos do Playwright esperam o elemento aparecer e ficar pronto. As conferências como `assertPath` e `assertTextContains` também insistem, por até cinco segundos. Uma pausa fixa é lenta quando sobra e falha quando falta.

## Quando algo falha

| Comando | O que mostra |
| --- | --- |
| `node ace test browser --headed` | O navegador na sua frente |
| `node ace test browser --slow=500` | Meio segundo entre os passos |
| `node ace test browser --trace=onError` | Um rastro com telas e pedidos, para abrir depois |
| `node ace test browser --browser=firefox` | Outro navegador |

O rastro é o melhor amigo na integração contínua, onde você não está olhando.

> [!nao] Limpar com transação aqui
>
> Prefira o `truncate`. O navegador faz vários pedidos ao mesmo tempo, em conexões que podem não enxergar a transação do teste.

> [!sim] Cinco bons valem mais que cem
>
> Escolha os caminhos que, quebrados, param o negócio: entrar, reservar, pagar. O resto cabe em testes HTTP, muito mais rápidos.

> [!atencao] Grave em vez de escrever
>
> Troque o `visit` por `record`. O navegador abre, você usa o site, e o Playwright escreve os passos em código. Copie, troque os seletores frágeis e acrescente as conferências.
