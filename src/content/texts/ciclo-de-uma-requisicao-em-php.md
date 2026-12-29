> [!definicao]
>
> Uma **requisição** é um pedido do navegador: “quero esta página”. O **ciclo** é o caminho completo, do pedido até a resposta chegar.

> [!analogia] O pedido pelo interfone
>
> Toca o interfone da floricultura. A pessoa diz **o que quer** (um buquê), **para onde** (rua tal) e alguns detalhes (“sem fita”). Lá dentro, alguém anota em uma ficha, com um campo para cada coisa. Monta-se o buquê, entrega-se pela janelinha e a ficha vai para o lixo. O PHP preenche essa ficha antes de o seu código começar.

```animacao
pedido-pelo-interfone-php
```

## O que chega

O navegador manda um texto. Este é um de verdade, encurtado:

```http
GET /vitrine.php?cor=branca HTTP/1.1
Host: localhost:8000
User-Agent: Mozilla/5.0 ...
Accept-Language: pt-BR
```

- `GET`: a **ação**. Quero receber algo
- `/vitrine.php`: o **caminho**
- `?cor=branca`: detalhes
- As outras linhas são os **cabeçalhos**: informações sobre o pedido

## A ficha já preenchida

O PHP lê aquele texto e deixa tudo em variáveis prontas:

```php vitrine.php
<?php

echo 'ação: ', $_SERVER['REQUEST_METHOD'], "\n";
echo 'caminho: ', parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), "\n";
echo 'cor: ', htmlspecialchars($_GET['cor'] ?? 'qualquer'), "\n";
echo 'idioma: ', htmlspecialchars($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? 'não disse'), "\n";
```

```bash
curl -H 'Accept-Language: pt-BR' 'http://localhost:8000/vitrine.php?cor=branca'
```

```text saída
ação: GET
caminho: /vitrine.php
cor: branca
idioma: pt-BR
```

O `curl` é um navegador sem tela, no terminal. É ótimo para ver exatamente o que vai e o que volta.

| Variável | Traz |
| --- | --- |
| `$_SERVER` | O pedido: ação, caminho, cabeçalhos |
| `$_GET` | O que veio depois do `?` |
| `$_POST` | O que veio de um formulário |
| `$_FILES` | Arquivos enviados |
| `$_COOKIE` | O que o navegador guardou para você |
| `$_SESSION` | O que **você** guardou sobre o visitante |

Elas existem em qualquer lugar, até dentro de funções. Chamam-se **superglobais**.

## O que volta

Tudo o que você escreve com `echo`, e todo HTML fora das marcas, vira o **corpo** da resposta. Junto vão um número (200, deu certo) e cabeçalhos:

```bash
curl -i 'http://localhost:8000/vitrine.php'
```

```text saída
HTTP/1.1 200 OK
X-Powered-By: PHP/8.6.1
Content-type: text/html; charset=UTF-8

ação: GET
caminho: /vitrine.php
cor: qualquer
idioma: não disse
```

`Content-type: text/html` diz ao navegador que é uma página.

## Do começo ao fim

**Um pedido inteiro**

```fluxo
Navegador pede: ação, caminho e dados
PHP preenche as superglobais
Seu código roda de cima para baixo
A resposta sai
Tudo é esquecido
```

- [ ] Vi os cabeçalhos de uma página com `curl -i`
- [ ] Sei em qual variável procurar cada dado

> [!nao] Veja no navegador também
>
> Aperte F12, abra a aba **Rede** e recarregue. Cada linha é um pedido. Clique em uma para ver o que foi e o que voltou.

> [!atencao] Acreditar na ficha
>
> Tudo o que está em `$_GET`, `$_POST`, `$_COOKIE` e nos cabeçalhos foi escrito por **outra pessoa**. Quase sempre é gente boa. Confira como se não fosse.
