> [!definicao]
>
> Cada pedido HTTP chega **sem lembrar do anterior**. A **sessão** resolve isso: na primeira vez, o servidor entrega um cookie. Nos pedidos seguintes, o navegador o devolve, e o servidor sabe quem é.

> [!analogia] A pulseira do resort
>
> Na chegada, você mostra o documento **uma vez** e recebe uma pulseira lacrada. No bar e na piscina, basta mostrar a pulseira. Ela não abre sem rasgar, e só a recepção sabe fazer outra igual. Ninguém pede o documento a cada suco.

```animacao
pulseira-do-resort-nuxtjs
```

## O segredo

O Nuxt sela o cookie com uma chave que vem do ambiente. Gere uma:

```bash
openssl rand -base64 32
```

```ini .env
NUXT_APP_SECRET=troque-por-um-valor-longo-e-aleatorio-aqui
```

Em desenvolvimento, o Nuxt cria uma sozinho. Em produção, sem ela a sessão dá erro.

> [!nao] Mudar o segredo desconecta todos
>
> Os cookies antigos deixam de abrir. Use um valor por ambiente e guarde bem.

## Guardar e ler

```ts server/api/visitas.get.ts
import { defineHandler, useSession } from 'nuxt/server'

export default defineHandler(async (event) => {
  const sessao = await useSession<{ visitas: number }>(event)
  await sessao.update((atual) => ({ visitas: (atual.visitas ?? 0) + 1 }))
  return { visitas: sessao.data.visitas }
})
```

O `curl` precisa guardar o cookie em um arquivo, como o navegador faria:

```bash
curl -s -w '\n' -c /tmp/potinho http://localhost:3000/api/visitas
curl -s -w '\n' -b /tmp/potinho -c /tmp/potinho http://localhost:3000/api/visitas
curl -s -w '\n' http://localhost:3000/api/visitas
```

```text Resposta
{"visitas":1}
{"visitas":2}
{"visitas":1}
```

O terceiro pedido foi sem cookie: para o servidor, é outra pessoa.

## O que há no cookie

```bash
curl -s -o /dev/null -D - http://localhost:3000/api/visitas | grep -io 'nuxt-session=Fe26\|httponly\|secure\|samesite=lax'
```

```text Resposta
nuxt-session=Fe26
HttpOnly
Secure
SameSite=Lax
```

O conteúdo começa com `Fe26` e segue com letras embaralhadas. A pessoa não lê nem altera. As outras palavras são proteções:

| Atributo | O que impede |
|---|---|
| `HttpOnly` | Um script da página ler o cookie |
| `Secure` | O cookie viajar sem HTTPS |
| `SameSite=Lax` | Outro site enviar um formulário em nome da pessoa |

> [!atencao] Secure no seu computador
>
> Navegadores aceitam `Secure` em `localhost`, mesmo sem HTTPS. Em um endereço como `192.168.0.10`, não.

## Funções

| Função | O que faz |
|---|---|
| `useSession(event)` | Abre a sessão, com `data`, `update` e `clear` |
| `getSession(event)` | Só lê |
| `updateSession(event, {}, dados)` | Soma dados e sela de novo |
| `clearSession(event)` | Apaga |

A duração vai nas opções, em segundos: `useSession(event, { maxAge: 60 * 60 * 24 * 7 })`. Use as **mesmas opções** em todo lugar. Uma função em `server/utils` resolve.

> [!nao] Importe de nuxt/server
>
> O h3 tem funções com os mesmos nomes, e elas são importadas sozinhas. São outra implementação, com outro cookie. O `import` explícito evita a mistura.

## O que guardar, e o que não

> [!sim] Guarde
>
> O id da pessoa, o nome para mostrar, o papel (`hospede` ou `equipe`).

> [!nao] Não guarde
>
> Senha, foto, lista de reservas. O cookie tem limite de 4 KB e vai em **cada** pedido.

## O ponto fraco: não dá para cancelar

Os dados estão no cookie, e não no servidor. Se alguém copiar o cookie, a cópia vale até vencer, mesmo depois de a pessoa sair. Para poder cancelar:

**Sessão que se cancela**

```fluxo
Cookie [só um código]
Servidor [procura o código no banco]
Achou [segue]
Não achou [pede login]
```

Guarde o código no banco ou em um [storage](/conceitos/storage-no-nitro), e apague a linha para desconectar. É o que se espera de "sair de todos os aparelhos". Para a maioria dos sites pequenos, um `maxAge` curto basta.
