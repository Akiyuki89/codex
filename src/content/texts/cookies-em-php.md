> [!definicao]
>
> Um **cookie** é um texto pequeno que o seu site pede ao navegador para guardar. A cada novo pedido, o navegador o manda de volta.

> [!analogia] O cartão de fidelidade
>
> O Seu Nino não decora o rosto de todo mundo. Ele dá um **cartãozinho**: “prefere entrega à tarde”. O cliente leva na carteira e mostra a cada visita. Funciona bem, com um porém: o cartão está **na mão do cliente**. Ele pode perder, rasgar ou escrever “tem direito a 50% de desconto”. O que vale dinheiro não se anota ali.

```animacao
cartao-de-fidelidade-php
```

## Dar e receber

```php visita.php
<?php

$visitas = (int) ($_COOKIE['visitas'] ?? 0) + 1;

setcookie('visitas', (string) $visitas, [
    'expires' => time() + 60 * 60 * 24 * 30,
    'path' => '/',
    'secure' => true,
    'httponly' => true,
    'samesite' => 'Lax',
]);

echo "Visita número $visitas\n";
```

```bash
curl -i http://localhost:8000/visita.php
```

```text saída
Set-Cookie: visitas=1; expires=...; Max-Age=2592000; path=/; secure; HttpOnly; SameSite=Lax
Visita número 1
```

O PHP mandou a linha `Set-Cookie`. No próximo pedido, o navegador devolve:

```bash
curl -H 'Cookie: visitas=1' http://localhost:8000/visita.php
curl -H 'Cookie: visitas=1000000' http://localhost:8000/visita.php
```

```text saída
Visita número 2
Visita número 1000001
```

Na segunda linha eu **inventei** o valor, e o PHP acreditou. Não custou nada.

## Só no próximo pedido

`setcookie` escreve um cabeçalho de **saída**. `$_COOKIE` mostra o que **chegou**. Na mesma página em que você cria o cookie, ele ainda não está lá.

E, como é cabeçalho, vem antes de qualquer `echo`.

## As proteções

| Opção | Faz |
| --- | --- |
| `httponly` | O JavaScript da página não consegue ler |
| `secure` | Só viaja por HTTPS |
| `samesite` | `Lax`: não vai em envios feitos por outro site |
| `expires` | Até quando vale. Sem ela, some ao fechar o navegador |
| `path` | Em que parte do site vale |

Ligue as três primeiras **sempre**. No seu computador, `localhost` conta como seguro nos principais navegadores.

## Apagar

Não há um “apague”. Você manda o mesmo cookie, com data no passado e o **mesmo** `path`:

```php
setcookie('visitas', '', ['expires' => 1, 'path' => '/']);
```

## O que escrever nele

| Pode | Não pode |
| --- | --- |
| Preferência: tema escuro, idioma | Senha |
| Um código sorteado, sem sentido | “Sou administrador” |
| | Preço, desconto, saldo |

Para lembrar **quem** é a pessoa, o cookie leva só um código sorteado, e os dados ficam com você. Isso é a [sessão](/conceitos/sessoes-em-php).

- [ ] Nada que valha dinheiro ou acesso está no cookie
- [ ] `httponly`, `secure` e `samesite` ligados

> [!nao] O aviso de cookies
>
> Pela LGPD, os cookies necessários para o site funcionar não dependem de consentimento. Os de propaganda e rastreamento, sim. Se você só usa os primeiros, a história é bem mais simples.

> [!atencao] Guardar muita coisa
>
> Cada cookie tem uns 4 KB, e viaja em **todo** pedido, até no de cada imagem. Guarde pouco.
