> [!definicao]
>
> O **cache** guarda o resultado de um trabalho para usar de novo sem refazê-lo. No Laravel, é uma caixa com chaves, valores e prazos, que pode morar no Redis, no banco ou em arquivos.

> [!analogia] A garrafa térmica
>
> O escritório passa café a cada hora e deixa na garrafa. Ninguém ferve água por xícara. O café das nove e dez está ótimo; o das cinco da tarde, feito de manhã, **não**. E se a garrafa esvaziar com dez pessoas na copa? Se cada uma for passar o seu, há dez bules no fogo. Basta **uma** ir, e as outras esperam.

```animacao
garrafa-termica-php
```

## Lembrar

```php lembrar.php
<?php

use App\Models\Flor;
use Illuminate\Support\Facades\Cache;

Flor::factory()->count(3)->create();

function vitrine(): int
{
    return Cache::remember('vitrine', now()->addMinutes(10), function (): int {
        echo "  (foi ao banco)\n";

        return Flor::where('estoque', '>', 0)->count();
    });
}

echo vitrine(), "\n";
echo vitrine(), "\n";

Cache::forget('vitrine');
echo vitrine(), "\n";
```

Rodando com `php lembrar.php`:

```text saída
  (foi ao banco)
3
3
  (foi ao banco)
3
```

“Existe? Devolva. Não existe? Calcule, guarde e devolva.” É o uso de nove em cada dez casos.

## Quando jogar fora

São dois jeitos, e convém usar os dois juntos:

- **Por prazo.** Simples. A vitrine pode mostrar um preço de até dez minutos atrás. Pergunte ao Nino se pode.
- **Por aviso.** Mudou uma flor, `Cache::forget('vitrine')`. O lugar natural é o [observador](/conceitos/observadores-e-eventos-de-modelo) do modelo.

O prazo é a rede de segurança: se alguém esquecer o aviso, o erro dura dez minutos, e não para sempre. Evite `rememberForever`.

## A garrafa vazia

O prazo venceu na hora do pico. Cem pessoas pedem a vitrine, nenhuma acha, e as cem calculam. É a **debandada**. O `flexible` evita:

```php
Cache::flexible('vitrine', [300, 900], fn () => Flor::vitrine());
```

Até 5 minutos, está fresco. Entre 5 e 15, ele entrega o **velho** na hora e renova depois de responder, uma pessoa só. Passou de 15, calcula na frente.

## Um de cada vez

A trava serve para muito mais que cache. Aqui, dois cliques no botão “Fechar o caixa”:

```php trava.php
<?php

use Illuminate\Support\Facades\Cache;

$primeira = Cache::lock('fechar-caixa', seconds: 30);
$segunda = Cache::lock('fechar-caixa', seconds: 30);

echo $primeira->get() ? "a primeira entrou\n" : "ocupado\n";
echo $segunda->get() ? "a segunda entrou\n" : "a segunda: ocupado\n";

$primeira->release();
echo $segunda->get() ? "agora a segunda entrou\n" : "ocupado\n";
```

Rodando com `php trava.php`:

```text saída
a primeira entrou
a segunda: ocupado
agora a segunda entrou
```

Os 30 segundos existem para o caso de quem pegou cair no meio. Sem prazo, ficaria fechada para sempre.

## Contar e lembrar uma vez

```php outros.php
<?php

use Illuminate\Support\Facades\Cache;

Cache::add('visitas', 0, 3600);
Cache::increment('visitas');
Cache::increment('visitas');
echo Cache::get('visitas'), "\n";

echo Cache::add('aviso-de-hoje', true, 3600) ? "avisou\n" : "já tinha avisado\n";
echo Cache::add('aviso-de-hoje', true, 3600) ? "avisou\n" : "já tinha avisado\n";
```

Rodando com `php outros.php`:

```text saída
2
avisou
já tinha avisado
```

`add` só grava se a chave **não** existir, e diz se gravou. É um “só uma vez por hora” em uma linha.

## Durante uma requisição

`once(fn () => …)` guarda o resultado só até o fim da página. `Cache::memo()->get('chave')` evita ir ao Redis duas vezes na mesma requisição. Não têm problema de validade: a página acaba, e eles somem.

## Os enganos

| Engano | Consequência |
| --- | --- |
| Chave sem o dono: `carrinho` | A Marta vê o carrinho do João. Use `carrinho:{$id}` |
| Guardar um modelo inteiro | Muda a classe, e o que estava guardado quebra |
| Guardar `null` com `remember` | Conta como vazio, e recalcula sempre |
| Esconder uma consulta sem índice | Fica lenta quando o prazo vence |
| `cache:clear` na publicação | Todo mundo recalcula ao mesmo tempo |

O primeiro é o mais grave: é um vazamento de dados. Antes de guardar, pergunte: “esta resposta é igual para **todos**?”.

Prefira guardar listas e números. O Laravel 13 até traz uma opção, `serializable_classes`, que limita quais classes podem sair do cache, por [segurança](/conceitos/desserializacao-insegura-em-php).

## Onde guardar

| | |
| --- | --- |
| `database` | O padrão. Bom para começar |
| `redis` | Rápido e compartilhado. O mais usado |
| `file` | Um servidor só |
| `array` | Nos testes: some no fim |

## O que fica

- [ ] Medi, e a consulta já tem índice.
- [ ] Todo valor tem prazo.
- [ ] A chave inclui de quem é.
- [ ] A loja funciona, mais lenta, com o cache vazio.

> [!nao] Um cache que não pode cair não é cache
>
> É banco de dados. Se perder tudo é um desastre, guarde em outro lugar.

> [!atencao] Lembre assim
>
> Garrafa térmica, com hora marcada. E uma pessoa só vai passar o próximo.
