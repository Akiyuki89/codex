> [!definicao]
>
> O servidor não lembra de você entre um pedido e outro. É preciso mandar uma **prova** em cada um: um **cookie**, que o navegador envia sozinho, ou um **token**, que o seu código põe no cabeçalho **`Authorization`**.

> [!analogia] Pulseira ou crachá
>
> O **cookie** é a pulseira: presa no braço, aparece em toda porta sem você fazer nada, e ninguém tira. O **token** é o crachá no bolso: você mostra a quem quiser, e serve em vários prédios. Mas, se alguém pegar o crachá, **entra no seu lugar**.

```animacao
pulseira-ou-cracha-js
```

## Com cookie

```js cookie.js
const base = 'http://localhost:4877'

const login = await fetch(`${base}/entrar`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: 'leo@exemplo.com', senha: 'uma-senha-de-teste' }),
})
console.log(login.headers.get('set-cookie'))
```

```text saída
sessao=a1b2c3; HttpOnly; Secure; SameSite=Lax; Path=/
```

Em uma página, o navegador guarda o cookie e o manda nos próximos pedidos **à mesma origem**, sem nenhum código. Para outra origem, é preciso `credentials: 'include'` e a liberação no CORS.

| Marca | Protege de |
| --- | --- |
| `HttpOnly` | Um script ler o cookie |
| `Secure` | Viajar sem HTTPS |
| `SameSite=Lax` | Outro site fazer pedidos em seu nome |

## Com token

```js
const r = await fetch('/api/eu', {
  headers: { authorization: `Bearer ${token}` },
})
```

Comum em aplicativos de celular, em conversas entre servidores e quando a API fica em outro domínio.

## O token venceu: renovar uma vez

Se cinco pedidos levam 401 juntos, não renove cinco vezes. Guarde a **Promise** da renovação:

```js renovar.js
const base = 'http://localhost:4877'
let token = 'vencido'
let renovando = null

function renovar() {
  renovando ??= fetch(`${base}/renovar`, { method: 'POST' })
    .then((r) => r.json())
    .then((d) => { token = d.token })
    .finally(() => { renovando = null })
  return renovando
}

async function pedir(rota) {
  const tentar = () =>
    fetch(base + rota, { headers: { authorization: `Bearer ${token}` } })

  let r = await tentar()
  if (r.status === 401) {
    await renovar()
    r = await tentar()   // só mais uma vez
  }
  return r.json()
}

console.log(await Promise.all([pedir('/eu'), pedir('/pedidos'), pedir('/eu')]))
```

O resultado:

```text saída
  (servidor: renovou)
[ { nome: 'Léo' }, { nome: 'pedidos' }, { nome: 'Léo' } ]
```

Três pedidos recusados, **uma** renovação.

## Onde guardar

| Lugar | Um script malicioso lê? | Sobrevive a F5? |
| --- | --- | --- |
| Cookie `HttpOnly` | Não | Sim |
| Variável na memória | Difícil | Não |
| `localStorage` | **Sim** | Sim |

Para um site com servidor próprio, o cookie `HttpOnly` é a escolha mais segura.

> [!atencao] Esconder o botão não é proteger
>
> `if (usuario.admin) mostrarBotao()` é conforto, e não segurança: qualquer pessoa chama a API pelo console. Quem decide se pode é **o servidor, em todo pedido**.
