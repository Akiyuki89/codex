> [!definicao]
>
> O **Twig** é uma linguagem para escrever páginas. Você põe marcas no meio do HTML, e ele as troca pelos dados. É do time do Symfony, e funciona em qualquer projeto PHP.

> [!analogia] O papel de carta com janelinhas
>
> A papelaria imprime mil folhas com o logotipo, o rodapé e **janelas** em branco: aqui o nome, ali o texto. Quem escreve preenche as janelas, e não consegue mexer no logotipo nem que queira. A carta de cobrança e a de aniversário usam o mesmo papel.

```animacao
papel-de-carta-com-janelas-php
```

## Os dois sinais

```twig templates/flores.html.twig
{% extends 'base.html.twig' %}

{% block titulo %}Vitrine{% endblock %}

{% block corpo %}
<ul>
{% for flor in flores|filter(f => f.estoque > 0) %}
    <li>{{ flor.nome|capitalize }}: R$ {{ (flor.centavos / 100)|number_format(2, ',', '.') }}</li>
{% else %}
    <li>Acabou tudo por hoje.</li>
{% endfor %}
</ul>
{% endblock %}
```

O esqueleto do site fica em outro arquivo, com as janelas:

```twig templates/base.html.twig
<!doctype html>
<html lang="pt-BR">
<title>{% block titulo %}Floricultura{% endblock %}</title>
<body>
{% block corpo %}{% endblock %}
<footer>Floricultura do Nino</footer>
</body>
</html>
```

```php mostrar.php
<?php

require 'vendor/autoload.php';

$twig = new Twig\Environment(new Twig\Loader\FilesystemLoader('templates'), ['strict_variables' => true]);

echo $twig->render('flores.html.twig', ['flores' => [
    ['nome' => 'rosa', 'centavos' => 550, 'estoque' => 40],
    ['nome' => 'lírio <branco>', 'centavos' => 1200, 'estoque' => 3],
    ['nome' => 'cravo', 'centavos' => 400, 'estoque' => 0],
]]);
```

Rodando com `php mostrar.php`:

```html saída
<!doctype html>
<html lang="pt-BR">
<title>Vitrine</title>
<body>
<ul>
    <li>Rosa: R$ 5,50</li>
    <li>Lírio &lt;branco&gt;: R$ 12,00</li>
</ul>
<footer>Floricultura do Nino</footer>
</body>
</html>
```

`{{ }}` mostra um valor. `{% %}` faz alguma coisa: laço, condição, bloco. O `|` passa o valor por um **filtro**. O `else` do `for` vale quando a lista está vazia.

## O escape

O lírio veio com um sinal de `<` no nome, e saiu como **texto**: `&lt;branco&gt;`. O Twig faz isso com tudo. Se alguém cadastrar uma flor com um pedaço de código no nome, ele aparece escrito e não roda.

O filtro `|raw` desliga a proteção. Só para HTML que **você** escreveu. Procure `|raw` na revisão, como se procura `{!! !!}` no Blade.

Dentro de um atributo ou de um script, diga o lugar: `{{ nome|e('html_attr') }}`, `{{ dados|json_encode|e('js') }}`.

## Não dá para escrever PHP

No Blade, `@php` abre uma porta. No Twig, ela não existe. Você não consulta o banco no meio da página, nem por pressa. A tela recebe pronto do controlador:

```php
return $this->render('flores.html.twig', ['flores' => $repositorio->disponiveis()]);
```

`flor.nome` serve para uma lista, uma propriedade ou um método `getNome()`. O Twig tenta os três.

## O que o Symfony acrescenta

| Escreva | Para |
| --- | --- |
| `path('flor_ver', {id: 3})` | O endereço de uma rota |
| `asset('img/rosa.jpg')` | Um arquivo público, com versão |
| `is_granted('EDITAR', pedido)` | Mostrar ou não um botão |
| `'oi'\|trans` | Tradução |
| `form(formulario)` | Um formulário inteiro |
| `app.user` | Quem entrou |

## Repetir pedaços

- `{% include %}` cola outro arquivo.
- `{% macro %}` é uma função de HTML.
- Os **componentes**, do pacote `symfony/ux-twig-component`, são uma classe mais uma tela: `<twig:Etiqueta cor="verde">Nova</twig:Etiqueta>`. É a melhor das três para algo que se repete com variações.

## Um filtro seu

A conta do dinheiro apareceu em cinco telas? Dê um nome a ela:

```php
final class DinheiroExtension
{
    #[AsTwigFilter('reais')]
    public function reais(int $centavos): string
    {
        return 'R$ ' . number_format($centavos / 100, 2, ',', '.');
    }
}
```

E a tela fica `{{ flor.centavos|reais }}`.

## No capricho

- `strict_variables` ligado: variável que não existe dá erro, em vez de sair vazia. O Symfony já liga em `dev`.
- `php bin/console lint:twig templates/` no CI pega marca mal fechada.
- O texto entre `{# #}` é comentário e **não** vai para o navegador, ao contrário de `<!-- -->`.

## O que fica

- [ ] Nenhum `|raw` sem motivo escrito.
- [ ] A tela só mostra. Quem calcula é outra classe.
- [ ] O que se repete virou componente ou filtro.
- [ ] `lint:twig` roda no CI.

> [!nao] Twig ou Blade?
>
> O Blade deixa mais solto e tem componentes ótimos. O Twig é mais rígido e funciona fora do framework. Use o do seu projeto: a troca não compensa.

> [!atencao] Lembre assim
>
> Preencha as janelas. No logotipo, ninguém mexe.
