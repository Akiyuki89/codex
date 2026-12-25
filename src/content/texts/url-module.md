## O que é o módulo url?

> [!definicao]
>
> O módulo **URL (`url`)** lê, monta e altera endereços. Ele é um bom exemplo de como o Node.js amadureceu: nasceu com uma implementação própria e hoje segue o **padrão WHATWG**, o mesmo dos navegadores.

A versão curta deste artigo:

> [!nao] Pare de usar
>
> `url.parse()`

> [!sim] Use
>
> `new URL()`

## A mudança de paradigma

As duas APIs ainda convivem no Node:

- **Legada (`url.parse`, `url.format`):** específica do Node.js. O `url.parse()` está depreciado, mostra um aviso no terminal e tem falhas de segurança conhecidas.
- **WHATWG (`URL`):** o padrão da web. É global, então não precisa de `import`, e trata melhor os caracteres especiais.

## A maneira moderna

### Lendo uma URL

```js
const url = new URL(
  "https://ana:senha@api.exemplo.com:8080/v1/users?active=true#top",
);

url.protocol; // https:
url.hostname; // api.exemplo.com
url.port; // 8080
url.pathname; // /v1/users
url.hash; // #top
url.password; // senha
```

### Validando

O construtor lança um erro quando a URL é inválida. Para uma checagem simples, há o `URL.canParse()`.

```js
try {
  new URL("site-invalido");
} catch (erro) {
  console.error(erro.code); // ERR_INVALID_URL
}

URL.canParse("site-invalido"); // false
```

### Trabalhando com a query string

O `searchParams` permite ler e alterar os parâmetros sem concatenar strings:

```js
const url = new URL("https://loja.com/busca");

url.searchParams.append("q", "notebook gamer");
url.searchParams.append("filter", "dell");

console.log(url.href);
// https://loja.com/busca?q=notebook+gamer&filter=dell

url.searchParams.get("q"); // notebook gamer

for (const [nome, valor] of url.searchParams) {
  console.log(`${nome}: ${valor}`);
}
```

O espaço já foi codificado automaticamente.

---

> [!atencao] Válida não quer dizer segura
>
> `new URL("javascript:alert(1)")` **não** lança erro: o formato é válido. Se a URL vem do usuário, confira também o protocolo (`https:`) e, quando o servidor for acessá-la, o host.

## A maneira legada

Você vai encontrar isto em códigos antigos. Saiba ler, mas evite escrever.

```js
const url = require("node:url");

// O segundo argumento transforma a query em objeto
const lida = url.parse("https://exemplo.com/path?id=123", true);
lida.query.id; // "123"

// O inverso: monta a string a partir de um objeto
url.format({
  protocol: "https:",
  hostname: "exemplo.com",
  pathname: "/admin",
  query: { aba: "usuarios" },
});
// https://exemplo.com/admin?aba=usuarios
```

**Por que foi abandonada?**

1. **Segurança:** o `url.parse()` interpreta certos caracteres de forma diferente do navegador. Um atacante explora essa diferença para disfarçar o host, o que pode levar a **SSRF** (o servidor é induzido a acessar um endereço interno).
2. **Compatibilidade:** só existe no Node, enquanto a classe `URL` funciona igual em todo lugar.

## Caminhos relativos

Para partir de uma URL base e chegar a outra rota, passe a base no segundo argumento:

```js Novo
new URL("../three", "http://example.com/one/two/").href;
// http://example.com/one/three
```

```js Antigo
const url = require("node:url");

url.resolve("http://example.com/one/two/", "../three");
// http://example.com/one/three
```

> [!atencao] A barra no final importa
>
> Com a base `http://example.com/v1`, sem barra, `new URL("users", base)` resulta em `http://example.com/users`. O `v1` foi substituído. Com `http://example.com/v1/`, o resultado é `http://example.com/v1/users`.

## Dicas de segurança e arquitetura

### Um código para os dois lados

A classe `URL` roda igual no back-end e no front-end. Já o `require("url")` precisa de um polyfill no navegador, o que aumenta o bundle à toa.

### Senhas nos logs

Se a URL tiver credenciais, elas aparecem no log. Mascare antes de registrar:

```js
function urlParaLog(url) {
  const copia = new URL(url);
  if (copia.password) copia.password = "***";
  return copia.href;
}

urlParaLog("https://ana:123@api.com/v1"); // https://ana:***@api.com/v1
```

## Resumo

| Recurso | Legada | Moderna |
| --- | --- | --- |
| Leitura | `url.parse(str)` | `new URL(str)` |
| Query string | `parse(str, true).query` | `url.searchParams` |
| Formatação | `url.format(obj)` | `url.href` |
| Validação | Manual | Lança erro ou `URL.canParse()` |
| Onde funciona | Só no Node.js | Node.js, navegadores, Deno e Bun |
| Recomendação | Evitar | Usar |
