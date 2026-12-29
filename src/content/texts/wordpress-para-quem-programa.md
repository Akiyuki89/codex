> [!definicao]
>
> **WordPress** é um sistema de gestão de conteúdo, ou **CMS**: um programa pronto em que pessoas sem conhecimento técnico escrevem páginas. Quem programa o estende com **temas**, a aparência, e **plugins**, os recursos, por meio de **ganchos**, ou *hooks*.

> [!analogia] As tomadas da casa alugada
>
> Você não pode quebrar a parede para puxar um fio. Mas a casa tem **tomadas em todo canto**, e nelas você liga o que quiser. Mudou de ideia? Tira da tomada, e a parede está intacta. Quem puxa fio por dentro da parede perde tudo na próxima reforma do dono.

```animacao
tomadas-da-casa-php
```

## O que fica onde

```arvore
site
  wp-admin
  wp-includes
  wp-content
    themes
    plugins
    uploads
  wp-config.php
```

- **`wp-admin`** e **`wp-includes`** são o núcleo. **Não toque**: a próxima atualização apaga as suas mudanças.
- **`wp-content`** é seu: temas, plugins e arquivos enviados.
- **`wp-config.php`** tem a conexão com o banco e as chaves. Fica fora do Git.

No banco, quase tudo é um **post**: artigo, página, item de menu, imagem. A tabela `wp_posts` guarda todos, com uma coluna `post_type` que diz o que é. Os campos extras ficam em `wp_postmeta`.

## Os ganchos

O núcleo, ao montar uma página, grita em centenas de momentos: “vou mostrar o título”, “acabei de salvar um post”. O seu código se inscreve para ouvir.

```php ganchos.php
<?php

// AÇÃO: faça algo neste momento. Não devolve nada.
add_action('save_post_post', function (int $id, WP_Post $post): void {
    error_log("salvaram: {$post->post_title}");
}, 10, 2);

// FILTRO: receba, mude, devolva.
add_filter('the_title', function (string $titulo): string {
    return str_replace('rosa', '🌹 rosa', $titulo);
});
```

- O primeiro argumento é o **nome do gancho**.
- O `10` é a prioridade: números menores rodam antes.
- O `2` é quantos argumentos a função quer receber.

Um filtro que esquece o `return` **apaga** o valor. É o erro mais comum de quem começa.

Vamos ver o filtro agindo:

```bash
wp post create --post_title='Buquê de rosas vermelhas' --post_status=publish
wp eval 'foreach (get_posts() as $p) { echo get_the_title($p), "\n"; }'
```

```text saída
Success: Created post 5.
Buquê de 🌹 rosas vermelhas
Olá, mundo!
```

No banco, o título continua sem o desenho. O filtro age na hora de **mostrar**.

É o padrão [Observer](/conceitos/observer-em-php), com nomes em texto no lugar de classes.

## Buscar conteúdo

```php
$buques = new WP_Query([
    'post_type' => 'post',
    'posts_per_page' => 6,
    's' => 'buquê',
]);

while ($buques->have_posts()) {
    $buques->the_post();
    printf('<h2>%s</h2>', esc_html(get_the_title()));
}

wp_reset_postdata();
```

`wp_reset_postdata()` devolve a página ao estado anterior. Sem ele, o resto da tela acha que ainda está no último buquê.

Quando precisar de SQL, use `$wpdb->prepare()`, com `%s` e `%d` no lugar dos valores. Nunca cole um valor dentro da consulta.

## As três perguntas de segurança

Todo código que recebe algo no WordPress responde a três perguntas, e cada uma tem função pronta:

| Pergunta | Função |
| --- | --- |
| A pessoa **pode** fazer isso? | `current_user_can('edit_posts')` |
| Foi ela que **quis**, neste formulário? | `check_admin_referer`, com um *nonce* |
| O valor está **limpo**? | `sanitize_text_field` na entrada, `esc_html` e `esc_attr` na saída |

***Nonce*** é um código que o WordPress põe no formulário e confere na volta. Protege contra pedidos forjados por outro site.

## O terminal

O **WP-CLI** faz pelo terminal o que se faz na tela:

```bash
wp plugin list --update=available
wp plugin update --all
wp user list --role=administrator
wp search-replace 'http://antigo' 'https://novo' --dry-run
```

O último troca endereços no banco inteiro. Faça com `--dry-run` primeiro, que só mostra. Trocar com um editor de texto estraga dados guardados em formato serializado.

## Trabalhar como gente grande

- [ ] Git com o tema e os plugins **seus**, e não com o núcleo.
- [ ] Um ambiente de teste. Ninguém edita arquivo em produção.
- [ ] `define('DISALLOW_FILE_EDIT', true);` tira o editor de código do painel.
- [ ] Um tema filho, se a base é um tema de terceiros.
- [ ] Atualizações toda semana, com cópia de segurança antes.
- [ ] Poucos plugins, e só os mantidos. Apague os desativados.

O núcleo do WordPress é bem cuidado. A grande maioria das falhas conhecidas está em **plugins**, e muitas são exploradas poucas horas depois de divulgadas.

## Quando escolher

```ramos
O que é o projeto?
Site, blog ou notícias com quem escreve todo dia | WordPress, sem culpa
Loja pequena ou média | WordPress com WooCommerce
Sistema com regras próprias e muitas telas | Laravel ou Symfony
Conteúdo no WordPress, tela em outra tecnologia | WordPress só como API
```

A última opção usa a API que já vem pronta: `/wp-json/wp/v2/posts` devolve os posts em JSON.

> [!nao] Os blocos
>
> Desde 2018, a edição é por **blocos**: parágrafo, imagem, coluna. Os temas atuais também são feitos deles, com arquivos HTML e um `theme.json`. Criar um bloco novo pede JavaScript, e há um gerador oficial: `npx @wordpress/create-block`.

> [!atencao] O que fica
>
> O núcleo é intocável. Ação faz, filtro devolve. Confira permissão, intenção e limpeza, e mantenha tudo atualizado.
