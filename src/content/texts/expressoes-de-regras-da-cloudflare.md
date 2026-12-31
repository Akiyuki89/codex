> [!definicao]
>
> Uma **expressão** é a condição da regra, escrita como uma frase: **campo**, **comparação** e **valor**. Se a frase for verdadeira para aquele pedido, a regra age.

> [!analogia] O pedido ao segurança da festa
>
> "**Se** a pessoa está na lista **e não** está de chinelo, **pode entrar**." O segurança não interpreta: ele confere cada parte, com sim ou não, e junta as respostas.

```animacao
seguranca-da-festa-cloudflare
```

## A frase mais curta

```text campo, comparação, valor
http.request.uri.path eq "/contato"
```

E a composta, com `and`, `or` e `not`:

```text duas condições
http.host eq "loja.exemplo.com.br" and not ip.src.country eq "BR"
```

Nem é preciso decorar: o painel monta a frase com caixas de seleção, o **Expression Builder**. O link **Edit expression** mostra e edita o texto.

## Os campos que você mais vai usar

Para o endereço `https://loja.exemplo.com.br/fotos/bolo.jpg?tam=300`:

| Campo | Valor |
| --- | --- |
| `http.host` | `loja.exemplo.com.br` |
| `http.request.uri.path` | `/fotos/bolo.jpg` |
| `http.request.uri.path.extension` | `jpg` |
| `http.request.uri.query` | `tam=300` |
| `http.request.uri` | `/fotos/bolo.jpg?tam=300` |
| `http.request.full_uri` | o endereço inteiro, com `https://` |

E sobre quem pede:

| Campo | O que é |
| --- | --- |
| `http.request.method` | `GET`, `POST` e outros |
| `ip.src` | O IP do visitante |
| `ip.src.country` | O país, em duas letras |
| `http.user_agent` | O programa que a pessoa usa |
| `http.cookie` | Todos os cookies, em um texto só |

## As comparações

| Escreve | Quer dizer | Exemplo |
| --- | --- | --- |
| `eq` e `ne` | igual e diferente | `http.request.method eq "POST"` |
| `contains` | tem este pedaço | `http.cookie contains "sessao="` |
| `in` | está no conjunto | `ip.src.country in {"BR" "PT"}` |
| `wildcard` | combina com o molde | `http.request.uri.path wildcard "/fotos/*"` |
| `matches` | expressão regular | Só Business e Enterprise |

Dentro das chaves do `in`, os valores são separados por **espaço**, sem vírgula. "Começa com" e "termina com" são funções, e não operadores:

```text do jeito certo
starts_with(http.request.uri.path, "/blog/")
ends_with(http.request.uri.path, ".pdf")
```

## Treinando sem a Cloudflare

O asterisco parece óbvio até dar errado. Este programa imita as regras do `wildcard` descritas na documentação: o molde precisa cobrir o texto **inteiro**, `*` vale por qualquer quantidade de letras, inclusive nenhuma, e maiúscula não importa.

```js curinga.mjs
const escapar = (t) => t.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
const combina = (texto, molde) =>
  new RegExp("^" + molde.split("*").map(escapar).join(".*") + "$", "is").test(texto);

const molde = "http*://exemplo.com.br/fotos/*";
console.log("molde:", molde, "\n");
for (const u of [
  "https://exemplo.com.br/fotos/bolo.jpg",
  "http://exemplo.com.br/fotos/",
  "https://exemplo.com.br/FOTOS/a/b.png",
  "https://www.exemplo.com.br/fotos/bolo.jpg",
  "https://exemplo.com.br/fotos",
]) console.log(combina(u, molde) ? "sim" : "não", u);
```

O resultado:

```text saída
molde: http*://exemplo.com.br/fotos/* 

sim https://exemplo.com.br/fotos/bolo.jpg
sim http://exemplo.com.br/fotos/
sim https://exemplo.com.br/FOTOS/a/b.png
não https://www.exemplo.com.br/fotos/bolo.jpg
não https://exemplo.com.br/fotos
```

As duas últimas falham por pouco: o `www.` não está no molde, e falta a barra final. São os dois tropeços mais comuns.

## Armadilhas

- **Maiúsculas.** `eq` e `contains` diferenciam. Para não depender disso, use `lower(http.request.uri.path) contains "/admin"`.
- **`and` antes de `or`.** O motor resolve o `and` primeiro. Quando misturar, use **parênteses**.
- **O "?" faz parte do endereço completo.** Com `http.request.full_uri`, termine o molde com `*`. Com `uri.path`, ele não aparece.
- **`contains` pega demais.** `contains "/api"` combina também com `/apicultura`. Prefira `starts_with` com a barra no final.

Compare as duas formas abaixo. Só a segunda faz o que a pessoa queria:

```text parênteses mudam tudo
http.host eq "a.com.br" or http.host eq "b.com.br" and http.request.method eq "POST"
(http.host eq "a.com.br" or http.host eq "b.com.br") and http.request.method eq "POST"
```

A primeira vale para **qualquer** pedido a `a.com.br`, e só exige `POST` em `b.com.br`.

## Limites

Uma expressão pode ter até **4.096 caracteres** e, onde a expressão regular é permitida, até 64 delas. Se a sua passou disso por causa de uma lista de IPs, o lugar certo é uma [lista](/conceitos/listas-de-ip-na-cloudflare).

> [!nao] Testar em produção com Block
>
> Uma expressão errada em uma regra de bloqueio tranca visitantes de verdade. Comece por uma ação inofensiva, confira quem combinou e só depois bloqueie.

> [!atencao] Leia em voz alta
>
> "Se o caminho começa com barra blog barra e o cookie não contém sessão…". Se a frase soar estranha falada, a lógica costuma estar errada.
