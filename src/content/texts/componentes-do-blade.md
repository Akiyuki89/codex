> [!definicao]
>
> Um **componente** do Blade é um pedaço de tela em um arquivo próprio, usado como uma etiqueta: `<x-flor :flor="$flor" />`. Recebe valores e devolve HTML.

> [!analogia] O carimbo do cartório
>
> O escrevente não redige o reconhecimento de firma à mão, mil vezes por dia. Ele tem um **carimbo**, com o texto fixo e um espaço para o nome. Mudou a lei? Troca-se **um** carimbo, e todos os papéis de amanhã saem certos.

```animacao
carimbo-do-cartorio-php
```

## O primeiro

```blade resources/views/components/flor.blade.php
@props(['nome', 'centavos', 'destaque' => false])

<article {{ $attributes->class(['flor', 'flor--destaque' => $destaque]) }}>
    <h2>{{ $nome }}</h2>
    <p>R$ {{ number_format($centavos / 100, 2, ',', '.') }}</p>
    {{ $slot }}
</article>
```

- `@props` lista o que ele aceita. O que tem valor padrão é opcional.
- `$slot` é tudo que for escrito **entre** a abertura e o fechamento.
- `$attributes` é o resto: `id`, `class`, `data-…`. O `class()` **junta** as suas com as de quem usou.

## O molde do site

Cabeçalho, menu e rodapé, uma vez só:

```blade resources/views/components/molde.blade.php
@props(['titulo'])
<!doctype html>
<html lang="pt-BR">
<title>{{ $titulo }} · Floricultura do Nino</title>
<main>
    {{ $slot }}
</main>
@isset($rodape)
<footer>{{ $rodape }}</footer>
@endisset
</html>
```

## Usando

```blade resources/views/vitrine.blade.php
<x-molde titulo="Vitrine">
    @foreach ($flores as $flor)
        <x-flor :nome="$flor['nome']" :centavos="$flor['centavos']" :destaque="$loop->first" class="grande">
            <button>Comprar</button>
        </x-flor>
    @endforeach

    <x-slot:rodape>Entregamos até as 18h</x-slot>
</x-molde>
```

```html saída
<!doctype html>
<html lang="pt-BR">
<title>Vitrine · Floricultura do Nino</title>
<main>
    <article class="flor flor--destaque grande">
    <h2>Rosa</h2>
    <p>R$ 5,50</p>
    <button>Comprar</button>
</article>
            <article class="flor grande">
    <h2>Lírio</h2>
    <p>R$ 12,00</p>
    <button>Comprar</button>
</article>
</main>
<footer>Entregamos até as 18h</footer>
</html>
```

Com dois-pontos, `:nome` recebe uma **expressão** do PHP. Sem eles, `titulo="Vitrine"` é o texto mesmo. É a confusão mais comum: `centavos="$flor"` passa o texto `$flor`.

O rodapé entrou em um lugar **com nome**, `x-slot:rodape`.

## Com uma classe

Se a peça precisa de lógica, ela ganha uma classe:

```bash
php artisan make:component EstrelasDaFlor
```

```php
class EstrelasDaFlor extends Component
{
    public function __construct(public float $nota) {}

    public function cheias(): int
    {
        return (int) round($this->nota);
    }

    public function render(): View
    {
        return view('components.estrelas-da-flor');
    }
}
```

Na tela, `$nota` e `$cheias()` já existem. Para a maioria, só o arquivo da tela basta.

## Pastas

`resources/views/components/form/campo.blade.php` vira `<x-form.campo />`. Agrupe assim quando passarem de uma dúzia.

## O jeito antigo

Você verá muito projeto com isto:

```blade
@extends('molde')
@section('conteudo') … @endsection
```

Funciona e não vai sumir. O componente é preferido porque diz, em `@props`, o que precisa receber.

## Quando criar um

- [ ] O mesmo pedaço apareceu pela **terceira** vez.
- [ ] Ele tem um nome que o Nino entenderia: botão, preço, cartão da flor.
- [ ] Mudar em um lugar deve mudar em todos.

Se dois pedaços só são parecidos **por acaso**, deixe-os separados. Um componente com oito opções, cada uma para um caso, é pior que dois arquivos.

## O que fica

- [ ] O molde do site é um componente.
- [ ] Os campos de formulário também: rótulo, campo e erro, sempre juntos.
- [ ] Componente não busca no banco.
- [ ] Repasso `$attributes`, para quem usa poder pôr um `id`.

> [!nao] E o CSS?
>
> O kit do Laravel usa Tailwind, que combina bem com componentes: as classes ficam em um arquivo só. Qualquer outro CSS também serve.

> [!atencao] Lembre assim
>
> Um carimbo, com espaço para o nome. Mudou a lei, troca-se um.
