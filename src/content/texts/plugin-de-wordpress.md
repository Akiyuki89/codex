> [!definicao]
>
> Um **plugin** é uma pasta em `wp-content/plugins` com um arquivo PHP que tem um comentário especial no topo. Ligado no painel, o WordPress o carrega em toda visita, e ele usa os **ganchos** para participar.

> [!analogia] A banca na feira
>
> A feira já tem rua, cliente, luz e segurança. Você chega com a sua **banca desmontável**: placa com o nome, produtos e preço. Monta nos pontos marcados no chão. Se uma banca vai embora, a feira segue. Se ela se espalha na calçada dos outros, dá briga.

```animacao
banca-na-feira-php
```

## O arquivo

O plugin cria um tipo de conteúdo, “Flor”, com preço, e um jeito de mostrar as flores em qualquer página:

```php flores-do-nino/flores-do-nino.php
<?php
/**
 * Plugin Name: Flores do Nino
 * Description: Catálogo de flores com preço.
 * Version: 1.0.0
 * Requires PHP: 8.2
 */

namespace Nino\Flores;

defined('ABSPATH') || exit;            // ninguém abre este arquivo direto

const CAMPO = '_nino_centavos';

add_action('init', function (): void {
    register_post_type('nino_flor', [
        'labels' => ['name' => 'Flores', 'singular_name' => 'Flor'],
        'public' => true,
        'show_in_rest' => true,
        'menu_icon' => 'dashicons-palmtree',
        'supports' => ['title', 'editor', 'thumbnail'],
    ]);
});

require __DIR__ . '/preco.php';
require __DIR__ . '/mostrar.php';

register_activation_hook(__FILE__, function (): void {
    flush_rewrite_rules();             // para os endereços novos funcionarem
});
```

O comentário no topo **é lido** pelo WordPress: nome, versão e o PHP mínimo. O `namespace` evita que uma função sua tenha o mesmo nome da de outro plugin, o que derrubaria o site.

O nome do tipo, `nino_flor`, tem prefixo pelo mesmo motivo.

## O campo de preço

Esta é a parte em que os plugins mais erram. O preço aparece em um formulário no painel e é gravado quando alguém salva:

```php flores-do-nino/preco.php
<?php

namespace Nino\Flores;

defined('ABSPATH') || exit;

add_action('add_meta_boxes_nino_flor', function (): void {
    add_meta_box('nino_preco', 'Preço', __NAMESPACE__ . '\\campoDePreco');
});

function campoDePreco(\WP_Post $flor): void
{
    wp_nonce_field('nino_salvar_preco', 'nino_nonce');
    $centavos = (int) get_post_meta($flor->ID, CAMPO, true);
    printf('<label>Centavos <input type="number" min="0" name="nino_centavos" value="%s"></label>', esc_attr($centavos));
}

add_action('save_post_nino_flor', function (int $id): void {
    $nonce = sanitize_key($_POST['nino_nonce'] ?? '');

    if (! wp_verify_nonce($nonce, 'nino_salvar_preco')) {
        return;                                    // não veio deste formulário
    }

    if (! current_user_can('edit_post', $id)) {
        return;                                    // não pode
    }

    update_post_meta($id, CAMPO, absint($_POST['nino_centavos'] ?? 0));
});
```

`absint` transforma qualquer coisa em um inteiro positivo. Se alguém manda texto, vira zero.

Testando com e sem o *nonce*, como se fossem dois envios:

```text saída
sem nonce: ''
com nonce: '650'
sem permissão: '650'
```

O envio sem *nonce* não gravou. O segundo gravou só o número. O terceiro, de um visitante, foi ignorado, e o preço continuou 650.

## Mostrar na página

Um ***shortcode*** é um código curto que a pessoa escreve no texto, como `[flores]`, e que vira HTML:

```php flores-do-nino/mostrar.php
<?php

namespace Nino\Flores;

defined('ABSPATH') || exit;

function lista(): array
{
    $flores = get_posts(['post_type' => 'nino_flor', 'numberposts' => 50, 'orderby' => 'title', 'order' => 'ASC']);

    return array_map(fn (\WP_Post $f) => [
        'nome' => $f->post_title,
        'centavos' => (int) get_post_meta($f->ID, CAMPO, true),
    ], $flores);
}

add_shortcode('flores', function (): string {
    $linhas = array_map(fn (array $f) => sprintf(
        '<li>%s: R$ %s</li>',
        esc_html($f['nome']),
        esc_html(number_format_i18n($f['centavos'] / 100, 2)),
    ), lista());

    return '<ul class="nino-flores">' . implode('', $linhas) . '</ul>';
});

add_action('rest_api_init', function (): void {
    register_rest_route('nino/v1', '/flores', [
        'methods' => 'GET',
        'callback' => __NAMESPACE__ . '\\lista',
        'permission_callback' => '__return_true',     // público de propósito
    ]);
});
```

O *shortcode* **devolve** o texto. Se usar `echo`, a lista aparece no lugar errado da página.

`esc_html` protege contra HTML escondido no nome. Uma flor cadastrada com marcação no título:

```text saída
<ul class="nino-flores">
<li>Lírio &lt;b&gt;branco&lt;/b&gt;: R$ 0,00</li>
<li>Rosa vermelha: R$ 6,50</li></ul>
```

E o endereço de API, que um aplicativo poderia usar:

```text saída
{"nome":"Lírio <b>branco</b>","centavos":0}
{"nome":"Rosa vermelha","centavos":650}
```

Com os endereços amigáveis ligados, ele fica em `/wp-json/nino/v1/flores`. Se a rota **muda** algo, `permission_callback` precisa conferir de verdade quem está pedindo.

## Limpar ao sair

Um arquivo `uninstall.php` na pasta do plugin roda quando alguém o **exclui**:

```php
<?php

defined('WP_UNINSTALL_PLUGIN') || exit;

delete_metadata('post', 0, '_nino_centavos', '', true);
```

Desativar não deve apagar nada: a pessoa pode religar amanhã.

## Antes de publicar

- [ ] Prefixo ou namespace em funções, opções, tipos e campos.
- [ ] CSS e JavaScript por `wp_enqueue_style` e `wp_enqueue_script`, só nas páginas que usam.
- [ ] Textos em `__('...', 'flores-do-nino')`, para tradução.
- [ ] Regras em classes à parte, testáveis sem o WordPress.
- [ ] A ferramenta **Plugin Check**, exigida pelo diretório oficial.
- [ ] Um arquivo `readme.txt`, com a versão testada.

> [!nao] Não guarde tudo em `wp_options`
>
> Opções marcadas para carregar sempre são lidas em toda visita. Um plugin que guarda um relatório ali deixa o site inteiro lento. Para muitos registros, use um tipo de conteúdo próprio ou crie uma tabela.

> [!atencao] O que fica
>
> Cabeçalho, namespace, tipo de conteúdo e ganchos. Na gravação: nonce, permissão, limpeza. Na saída: `esc_html`. E limpeza ao desinstalar.
