## O princípio comum

> [!definicao]
>
> **Nunca confie na entrada, e nunca confie no contexto da requisição.** Os três ataques deste artigo exploram uma dessas confianças.

- **Injection:** o dado do usuário é executado como **comando**.
- **XSS:** o dado do usuário vira **script** no navegador de outra pessoa.
- **CSRF:** outro site aproveita o **cookie** que o navegador envia sozinho.

## Injection

A defesa é sempre a mesma: **separar comando de dados** e validar o tipo e o formato na entrada.

### NoSQL injection

O MongoDB aceita objetos como filtro. Se o corpo da requisição vai direto para a consulta, o atacante envia um **operador** no lugar do valor.

```js Vulnerável
// Busca um código de recuperação de senha
const pedido = await Recuperacao.findOne({
  email: req.body.email,
  codigo: req.body.codigo,
});
```

```json O ataque
{ "email": "admin@exemplo.com", "codigo": { "$ne": null } }
```

O filtro passa a significar “código diferente de nulo”, e qualquer código serve. Fazer a conversão pelo schema do Mongoose **não** impede: ele aceita o operador.

As defesas, em ordem de importância:

1. **Valide o tipo na entrada.** Se `codigo` deve ser texto, um objeto é recusado antes da consulta.
2. **Descarte campos não declarados.** Isso também evita o **mass assignment**.
3. **Ligue o `sanitizeFilter` do Mongoose** como segunda barreira. Ele trata o operador como um valor comum.
4. **Nunca use `$where` com dados do usuário:** ele executa JavaScript no banco.

```js Corrigido
import mongoose from "mongoose";
import { z } from "zod";

mongoose.set("sanitizeFilter", true); // segunda barreira

const Entrada = z.object({
  email: z.email(),
  codigo: z.string().length(6),
});

app.post("/recuperar", async (req, res) => {
  const lido = Entrada.safeParse(req.body);
  if (!lido.success) return res.status(400).json({ erro: "Dados inválidos" });

  const pedido = await Recuperacao.findOne(lido.data);
  // ...
});
```

> [!atencao] O express-mongo-sanitize não funciona no Express 5
>
> Muitos tutoriais ainda o indicam. No Express 5, ele tenta sobrescrever `req.query`, que agora é só leitura, e **toda** requisição termina em erro 500.

### SQL injection

Use sempre consultas parametrizadas, nunca concatenação. Os ORMs já fazem isso. O perigo mora nas consultas “cruas”, montadas com texto.

```js Vulnerável
await pool.query(`SELECT * FROM users WHERE email = '${email}'`);
```

```js Corrigido
await pool.query("SELECT * FROM users WHERE email = $1", [email]);
```

### Command injection

Nunca monte um comando de terminal com texto do usuário. Passe os argumentos em uma lista, sem shell:

```js Vulnerável
exec(`convert ${arquivo} saida.png`); // arquivo = "a.jpg; rm -rf /"
```

```js Corrigido
execFile("convert", [arquivo, "saida.png"]);
```

Ainda assim, valide o valor: um nome que começa com `-` pode ser lido como opção do programa.

---

## XSS

O **Cross-Site Scripting** acontece quando o texto de alguém vira script no navegador de outra pessoa.

- **Stored:** fica salvo no banco e atinge todos que abrem a página. É o mais grave.
- **Reflected:** vem na própria URL e volta na resposta.
- **DOM-based:** o JavaScript do front-end insere o texto na página sem tratar.

Uma API que só devolve JSON também participa: é ela que guarda o comentário malicioso que o front-end vai mostrar. As defesas:

1. **Escapar na hora de exibir.** React e Angular já fazem isso. O perigo está em `dangerouslySetInnerHTML` e `[innerHTML]`.
2. **Sanitizar o HTML** quando você precisa aceitá-lo, com uma lista do que é **permitido**. Use `sanitize-html` no servidor ou DOMPurify no navegador.
3. **Cookies `HttpOnly`:** mesmo com XSS, o script não lê o token.
4. **Content Security Policy (CSP):** uma rede de segurança que impede o navegador de executar scripts não autorizados.
5. **`X-Content-Type-Options: nosniff`:** o navegador não tenta adivinhar o tipo e tratar JSON como HTML.

---

## CSRF

O **Cross-Site Request Forgery** confunde porque explora um comportamento **legítimo**: o navegador envia os cookies de um site sozinho, mesmo quando o pedido partiu de outro.

```animacao
pedido-forjado
```

### Eu preciso me preocupar?

- **Login por cookie:** sim. Vale também para o JWT guardado em cookie.
- **Token no cabeçalho `Authorization`:** não. O navegador nunca envia esse cabeçalho sozinho.

Isso não quer dizer que o cabeçalho seja melhor: para usá-lo, o token precisa ficar ao alcance do JavaScript, exposto ao XSS. São riscos diferentes, com defesas diferentes.

### As defesas

1. **Cookie com `SameSite`:** a primeira linha. O `Lax` barra a maioria dos casos, e o `Strict` é mais rígido. Defina sempre, sem contar com o padrão do navegador.
2. **Verificar a origem:** recuse pedidos que mudam dados quando o `Origin` ou o `Sec-Fetch-Site` indicar outro site.
3. **Token anti-CSRF:** um valor que o outro site não consegue ler nem adivinhar.
4. **Nunca mudar dados em um `GET`:** ele escapa do `SameSite=Lax`.

O antigo pacote `csurf` foi **descontinuado**. No Express, uma alternativa é o `csrf-csrf`:

```js
import cookieParser from "cookie-parser";
import { doubleCsrf } from "csrf-csrf";

const { doubleCsrfProtection, generateCsrfToken } = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET,
  getSessionIdentifier: (req) => req.cookies.sid, // liga o token à sessão
  cookieName: "__Host-csrf",
  cookieOptions: { sameSite: "lax", secure: true, httpOnly: true },
  getCsrfTokenFromRequest: (req) => req.headers["x-csrf-token"],
});

app.use(cookieParser());
app.get("/csrf", (req, res) => res.json({ token: generateCsrfToken(req, res) }));
app.use(doubleCsrfProtection); // vale para as rotas registradas abaixo
```

Leia o token de **um** lugar só, o cabeçalho ou o corpo. Aceitar vários dá mais caminhos ao atacante.

---

## Resumo

| Ataque | O que explora | Defesa principal |
| --- | --- | --- |
| Injection | Dado tratado como comando | Validar o tipo e parametrizar |
| XSS | Dado tratado como script | Escapar ao exibir, com CSP de reforço |
| CSRF | Cookie enviado sozinho | `SameSite`, origem e token |
