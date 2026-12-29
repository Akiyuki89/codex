> [!definicao]
>
> **XSS** é quando um texto escrito por alguém vira **código** na página que outra pessoa abre. A **política de conteúdo** (*Content Security Policy*, CSP) é um cabeçalho que diz ao navegador quais scripts são seus. Os outros ele não executa.

> [!analogia] A pulseira da festa
>
> Na portaria, o segurança confere os convidados: é a primeira barreira, e um dia ele se distrai. Por isso, lá dentro, só é servido quem tem a **pulseira** daquela noite. A cor muda **a cada festa**. Quem entrou por uma falha na porta fica no salão, parado, sem conseguir pedir nada.

```animacao
pulseira-da-festa-php
```

## Primeira barreira: o lugar importa

`htmlspecialchars` resolve o texto dentro do HTML. Em outros lugares, a regra é outra:

| Onde o texto entra | O que usar |
| --- | --- |
| Entre as marcas: `<p>…</p>` | `htmlspecialchars` |
| Em atributo: `value="…"` | `htmlspecialchars`, **sempre com aspas** |
| Dentro de `<script>` | `json_encode` com as opções de escape |
| Em um pedaço de endereço | `rawurlencode` |
| Em `href="…"` inteiro | Confira se começa com `https://` |

```php lugares.php
<?php
declare(strict_types=1);

$nome = 'Marta "Tita" <b>D\'Ávila</b>';

echo '<p>', htmlspecialchars($nome), "</p>\n";
echo '<script>const nome = ', json_encode(
    $nome,
    JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE,
), ";</script>\n";
echo '<a href="/buscar?q=', rawurlencode($nome), "\">\n";
```

Rodando com `php lugares.php`:

```text saída
<p>Marta &quot;Tita&quot; &lt;b&gt;D&#039;Ávila&lt;/b&gt;</p>
<script>const nome = "Marta \u0022Tita\u0022 \u003Cb\u003ED\u0027Ávila\u003C\/b\u003E";</script>
<a href="/buscar?q=Marta%20%22Tita%22%20%3Cb%3ED%27%C3%81vila%3C%2Fb%3E">
```

O `<b>` não apareceu como marca em nenhum dos três.

## Quando a pessoa **pode** usar HTML

O Nino escreve a descrição da flor com negrito e listas. Escapar tudo mostraria os sinais na tela. `strip_tags` deixa passar atributos. Use um limpador que conhece HTML:

```bash
composer require symfony/html-sanitizer
```

```php limpar.php
<?php
declare(strict_types=1);

require 'vendor/autoload.php';

use Symfony\Component\HtmlSanitizer\HtmlSanitizer;
use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;

$limpador = new HtmlSanitizer(
    (new HtmlSanitizerConfig())
        ->allowElement('p')
        ->allowElement('strong')
        ->allowElement('a', ['href'])
        ->allowLinkSchemes(['https']),
);

echo $limpador->sanitize(
    '<p style="color:red" onclick="qualquer()">Rosa <strong>vermelha</strong>. '
    . '<a href="https://example.com">Como cuidar</a></p>',
), "\n";
```

Rodando com `php limpar.php`:

```text saída
<p>Rosa <strong>vermelha</strong>. <a href="https://example.com">Como cuidar</a></p>
```

Ele parte do nada e **deixa** só o que você permitiu.

## Segunda barreira: a pulseira

A cada página, sorteie um número (o *nonce*). Mande-o no cabeçalho e ponha-o nos **seus** scripts:

```php pagina.php
<?php
declare(strict_types=1);

$numero = base64_encode(random_bytes(16));

header("Content-Security-Policy: default-src 'self'; script-src 'nonce-$numero'; "
    . "object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
?>
<!doctype html>
<title>Vitrine</title>
<p id="meu">esperando</p>
<p id="outro">esperando</p>

<script nonce="<?= $numero ?>">
    document.querySelector('#meu').textContent = 'rodou';
</script>

<script>
    document.querySelector('#outro').textContent = 'rodou';
</script>
```

O segundo script não tem o número. Ele está no lugar de um que entrou por engano. Abri em um navegador de verdade e li a página depois de pronta:

```text saída
</head><body><p id="meu">rodou</p>
<p id="outro">esperando</p>
```

O segundo **não executou**. O navegador registra o bloqueio no console, com o motivo.

O número tem de mudar a cada página. Se for fixo, qualquer um copia a pulseira.

## Ligar sem quebrar o site

Um site antigo tem `onclick="…"` e scripts soltos por toda parte. A CSP bloqueia todos. Vá em etapas:

**Da observação ao bloqueio**

```fluxo
Observe | Content-Security-Policy-Report-Only: nada é barrado, só avisado
Arrume | onclick vira addEventListener em um arquivo .js
Ligue | Content-Security-Policy, primeiro em uma página
Aperte | Tire o que ficou permitido à toa
```

Evite `'unsafe-inline'`. Ele libera qualquer script solto, e a política passa a ser enfeite.

## Como perceber

Os avisos da CSP chegam a um endereço seu, configurado com `report-uri` ou `report-to`. Um script bloqueado em página de **comentário** ou de **perfil** merece investigação na hora.

## O que fica

- [ ] O sistema de telas escapa sozinho, e as exceções são poucas.
- [ ] HTML de usuário passa por limpador, ao gravar ou ao mostrar.
- [ ] Nenhum `onclick` no HTML.
- [ ] CSP com número por página.
- [ ] O cookie da sessão é `HttpOnly`.

> [!nao] E o Laravel?
>
> O Blade escapa com `{{ }}` e não escapa com `{!! !!}`. Procure o segundo no projeto. Para a CSP, há `Vite::useCspNonce()`, que põe o número nos scripts da página.

> [!atencao] Lembre assim
>
> A porta pode falhar. Sem a pulseira de hoje, ninguém é servido.
