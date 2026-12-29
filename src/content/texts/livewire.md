> [!definicao]
>
> O **Livewire** faz pedaços da página responderem ao clique sem recarregar tudo. Você escreve só PHP e Blade. O JavaScript que conversa com o servidor já vem pronto.

> [!analogia] O teatro de bonecos
>
> A plateia vê o boneco virar a cabeça e responder. Quem mexe é o **titereiro**, atrás do pano. O boneco não pensa: a cada fala, um fio leva o pedido até ele e traz o movimento. É encantador, e fácil de ensaiar. Mas se o fio tiver dez quilômetros, a cabeça vira com **atraso**.

```animacao
teatro-de-bonecos-php
```

## Um componente

```bash
composer require livewire/livewire
php artisan make:livewire busca-de-flores
```

A partir da versão 4, a classe e a tela ficam **no mesmo arquivo**:

```blade resources/views/components/busca-de-flores.blade.php
<?php

use App\Models\Flor;
use Livewire\Attributes\Computed;
use Livewire\Attributes\Url;
use Livewire\Component;

new class extends Component
{
    #[Url]
    public string $busca = '';

    public int $noCarrinho = 0;

    #[Computed]
    public function flores()
    {
        return Flor::whereLike('nome', "%{$this->busca}%")->orderBy('nome')->limit(20)->get();
    }

    public function por(int $id): void
    {
        Flor::where('estoque', '>', 0)->findOrFail($id);
        $this->noCarrinho++;
    }
};
?>

<div>
    <input type="search" wire:model.live.debounce.300ms="busca" aria-label="Procurar flor">

    <ul>
        @foreach ($this->flores as $flor)
            <li wire:key="{{ $flor->id }}">
                {{ $flor->nome }}
                <button wire:click="por({{ $flor->id }})">Pôr no carrinho</button>
            </li>
        @endforeach
    </ul>

    <p>No carrinho: {{ $noCarrinho }}</p>
</div>
```

O gerador põe um ⚡ no começo do nome do arquivo, para você achar os componentes na pasta. É opcional.

Na página, basta `<livewire:busca-de-flores />`.

- `wire:model.live` manda o texto enquanto a pessoa digita. O `debounce.300ms` espera ela **parar** um pouco.
- `wire:click` chama o método `por`, no servidor.
- `wire:key` diz qual linha é qual. Sem ele, as linhas se embaralham.
- `#[Url]` põe a busca no endereço, e dá para compartilhar.

## Experimentar

```php prova.php
<?php

use App\Models\Flor;
use Livewire\Livewire;

foreach (['rosa vermelha', 'rosa branca', 'lírio'] as $nome) {
    Flor::create(['nome' => $nome, 'centavos' => 550, 'estoque' => 5]);
}

$tela = Livewire::test('busca-de-flores');
echo substr_count($tela->html(), '<li'), " na lista\n";

$tela->set('busca', 'rosa');
echo substr_count($tela->html(), '<li'), " depois de digitar rosa\n";

$tela->call('por', 1);
echo trim(strip_tags(strstr($tela->html(), '<p>'))), "\n";
```

Rodando com `php prova.php`:

```text saída
3 na lista
2 depois de digitar rosa
No carrinho: 1
```

Dá para testar a tela inteira sem navegador. Em um teste, use `->assertSee('rosa branca')` e `->assertSet('noCarrinho', 1)`.

## O que acontece no clique

**O fio até o titereiro**

```fluxo
Navegador | A pessoa clica. Vai um pedido com o estado do componente
Servidor | Refaz o objeto, chama o método
Servidor | Desenha a tela de novo
Navegador | Troca só o que mudou
```

O servidor **não** fica com o objeto na memória. O estado vai e volta, com uma assinatura para ninguém adulterar.

## Segurança

O que confunde: propriedades públicas e métodos públicos podem ser chamados pelo navegador, com qualquer valor, por quem souber abrir as ferramentas dele.

```php
#[Locked]
public int $pedidoId;                       // ninguém muda de fora

public function cancelar(): void
{
    $pedido = Pedido::findOrFail($this->pedidoId);
    $this->authorize('cancel', $pedido);    // confere SEMPRE
    $pedido->cancelar();
}
```

Trate cada método como uma rota. O botão estar escondido não impede ninguém.

## Deixar leve

- **Não** ponha uma lista grande em propriedade pública: ela viaja a cada clique. Use `#[Computed]`.
- Abrir e fechar um menu não precisa de servidor. Para isso existe o **Alpine**, que já vem junto: `x-data`, `x-show`.
- `#[Lazy]` carrega o componente pesado depois da página.
- `wire:loading` mostra que algo está acontecendo.

## Quando

| Ótimo para | Procure outra coisa |
| --- | --- |
| Painel, cadastro, busca, filtro | Editor, mapa, arrastar e soltar |
| Time que sabe PHP | Tela que precisa funcionar sem internet |
| Site que já é Blade | O mesmo servidor para celular e web |

## O que fica

- [ ] Todo método confere a permissão.
- [ ] Identificadores têm `#[Locked]`.
- [ ] Nada grande em propriedade pública.
- [ ] O que é só visual usa Alpine.

> [!nao] O componente sumiu, com erro de “várias raízes”
>
> A tela precisa ter **uma** marca por fora. Embrulhe tudo em um `<div>`.

> [!atencao] Lembre assim
>
> O boneco não pensa. Cada gesto passa pelo fio.
