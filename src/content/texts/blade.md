> [!definicao]
>
> O **Blade** é a linguagem de telas do Laravel. É HTML com chaves para mostrar valores e palavras com `@` para repetir e decidir. O arquivo termina em `.blade.php`.

> [!analogia] O convite com lacunas
>
> A gráfica imprime mil convites iguais, com linhas em branco: “Querida ______, esperamos você às ____”. Alguém preenche à mão, com **caneta**. O que se escreve na lacuna é só texto: se a convidada se chamar “Rasgue Aqui”, ninguém rasga o convite.

```animacao
convite-com-lacunas-php
```

## Uma tela

```blade resources/views/flores/lista.blade.php
<h1>Vitrine de {{ $dia }}</h1>

@forelse ($flores as $flor)
    <article @class(['flor', 'esgotada' => $flor['estoque'] === 0])>
        <h2>{{ $loop->iteration }}. {{ $flor['nome'] }}</h2>
        <p>R$ {{ number_format($flor['centavos'] / 100, 2, ',', '.') }}</p>
        @if ($flor['estoque'] === 0)
            <strong>Acabou</strong>
        @elseif ($flor['estoque'] < 5)
            <strong>Últimas {{ $flor['estoque'] }}</strong>
        @endif
    </article>
@empty
    <p>Nenhuma flor hoje.</p>
@endforelse
```

```php routes/web.php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => view('flores.lista', [
    'dia' => 'sexta',
    'flores' => [
        ['nome' => 'Rosa', 'centavos' => 550, 'estoque' => 40],
        ['nome' => 'Lírio <branco>', 'centavos' => 1200, 'estoque' => 0],
    ],
]));

Route::get('/vazia', fn () => view('flores.lista', ['dia' => 'domingo', 'flores' => []]));
```

Rodando com `php routes/web.php`:

```html saída
<h1>Vitrine de sexta</h1>
    <article class="flor">
        <h2>1. Rosa</h2>
        <p>R$ 5,50</p>
            </article>
    <article class="flor esgotada">
        <h2>2. Lírio &lt;branco&gt;</h2>
        <p>R$ 12,00</p>
                    <strong>Acabou</strong>
            </article>
<!-- domingo -->
<h1>Vitrine de domingo</h1>
    <p>Nenhuma flor hoje.</p>
```

O ponto em `flores.lista` é a barra da pasta. E veja o lírio: os sinais `<` e `>` viraram texto, sem ninguém pedir.

## As duas chaves

| Escreve | Faz |
| --- | --- |
| `{{ $x }}` | Mostra com `htmlspecialchars` |
| `{!! $x !!}` | Mostra **como veio** |
| `@{{ x }}` | Não mexe: é para o JavaScript da página |
| `{{-- nota --}}` | Comentário que não vai para o navegador |

:::perigo
`{!! !!}` com algo escrito por uma pessoa é [XSS](/conceitos/xss-e-csp-em-php). Procure por ele no projeto. Cada um precisa de uma resposta para “de onde vem este HTML?”.
:::

## As palavras que mais aparecem

```blade
@foreach ($flores as $flor) … @endforeach
@auth Olá, {{ auth()->user()->name }} @endauth
@guest <a href="{{ route('login') }}">Entrar</a> @endguest
@can('update', $flor) <a href="…">Editar</a> @endcan
@production <script src="/medidor.js"></script> @endproduction
```

Dentro do `@foreach` há um `$loop`: `$loop->first`, `$loop->last`, `$loop->iteration`.

## Formulário

```blade
<form method="post" action="{{ route('flores.update', $flor) }}">
    @csrf
    @method('PUT')

    <label for="nome">Nome</label>
    <input id="nome" name="nome" value="{{ old('nome', $flor->nome) }}">
    @error('nome') <p class="erro">{{ $message }}</p> @enderror

    <button>Salvar</button>
</form>
```

- `@csrf` põe a ficha. Sem ela, vem o erro **419**.
- `old()` devolve o que a pessoa digitou, se a validação recusar.
- `@error` mostra o recado daquele campo.

## Por baixo

O Blade traduz cada arquivo para PHP comum, uma vez, e guarda em `storage/framework/views`. Por isso não é mais lento. E por isso, quando a tela dá erro, o Laravel mostra a linha do **seu** arquivo.

## A tela não trabalha

Sinais de que ela está trabalhando demais:

- `App\Models\Flor::all()` dentro do Blade.
- Um `@php` com dez linhas.
- A mesma conta em duas telas.

Traga pronto do controlador. A tela só escreve nas lacunas.

## O que fica

- [ ] Uso `{{ }}` sempre, e justifico cada `{!! !!}`.
- [ ] Todo formulário que não é GET tem `@csrf`.
- [ ] Lista usa `@forelse`, e a tela vazia diz alguma coisa.
- [ ] Nenhuma consulta ao banco nas telas.

> [!nao] E o JavaScript?
>
> O Blade roda no servidor e entrega HTML pronto. Para telas que mudam sem recarregar, há o Livewire, que continua usando Blade, e o Inertia, com React, Vue ou Svelte.

> [!atencao] Lembre assim
>
> O que vai na lacuna é caneta. Ninguém rasga o convite por causa do nome.
