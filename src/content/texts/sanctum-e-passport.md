> [!definicao]
>
> O **Sanctum** dá a cada usuário fichas de acesso, os tokens, para usar em aplicativos. Também cuida do login de sites em JavaScript no mesmo domínio. O **Passport** transforma o seu sistema em um servidor OAuth 2, para terceiros.

> [!analogia] A chave do vizinho
>
> Para a sua irmã regar as plantas, você entrega **uma cópia da chave**, com uma etiqueta: “só o portão”. Perdeu? Troca aquela. Já um prédio com dezenas de empresas de entrega precisa de **portaria**: cadastro, autorização do morador, crachá com prazo. É muito mais trabalho, e no prédio faz sentido. Em casa, não.

```animacao
chave-do-vizinho-php
```

## Qual

| Quem vai usar a sua API | Use |
| --- | --- |
| O seu aplicativo de celular | Sanctum, com token |
| O seu site em React ou Vue, no mesmo domínio | Sanctum, com cookie |
| Um script ou o sistema do contador | Sanctum, com token |
| **Outras empresas**, em nome dos seus clientes | Passport |

## Sanctum com token

O `php artisan install:api` já o instalou. Falta uma linha no modelo:

```php app/Models/User.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected function casts(): array
    {
        return ['password' => 'hashed'];
    }
}
```

O aplicativo manda e-mail e senha **uma vez** e recebe a ficha:

```php routes/api.php
<?php

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;

Route::post('/entrar', function (Request $request): array {
    $request->validate(['email' => 'required|email', 'password' => 'required', 'aparelho' => 'required|string|max:60']);

    $user = User::where('email', $request->email)->first();

    if (! $user || ! Hash::check($request->password, $user->password)) {
        throw ValidationException::withMessages(['email' => 'E-mail ou senha não conferem.']);
    }

    $token = $user->createToken($request->aparelho, ['entregas:ver'], now()->addDays(30));

    return ['token' => $token->plainTextToken];
})->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/entregas', fn (Request $r): array => ['entregadora' => $r->user()->name]);

    Route::delete('/pedidos/{id}', fn (): array => ['apagado' => true])
        ->middleware('abilities:pedidos:apagar');

    Route::post('/sair', function (Request $r): array {
        $r->user()->currentAccessToken()->delete();

        return ['saiu' => true];
    });
});
```

```bash saída
nome: celular da Dora | pode: ["entregas:ver"] | guardado: hash de 64 letras

sem ficha:
{"message":"Unauthenticated."} 401
com a ficha:
{"entregadora":"Dora"} 200
apagar um pedido:
403
depois de sair:
{"message":"Unauthenticated."} 401
```

O que aconteceu:

- No banco fica só o **hash** da ficha. O texto dela aparece uma vez, na criação.
- Apagar deu **403**: esta ficha só pode ver entregas. São as **habilidades**.
- Ao sair, a ficha morre na hora. É a vantagem sobre um JWT.

Dê um nome ao aparelho. A pessoa vê a lista e apaga “celular antigo” sem sair dos outros.

## Prazo

Por padrão, as fichas do Sanctum **não vencem**. Passe a data, como acima, ou preencha `expiration` em `config/sanctum.php`. E agende `sanctum:prune-expired` todo dia.

## O seu site em JavaScript

Se o site está em `loja.example` e a API em `api.loja.example`, não use ficha guardada no navegador. Use o **cookie de sessão**: o Sanctum aceita os dois. O JavaScript não consegue ler o cookie, e um script malicioso também não.

O site chama `/sanctum/csrf-cookie`, faz o login normal, e pronto. Os domínios ficam em `SANCTUM_STATEFUL_DOMAINS`.

## Passport

Quando o sistema de contabilidade de **outra empresa** quer ler os pedidos da Marta, com a permissão dela, você precisa do ritual do [OAuth 2](/conceitos/oauth-2-e-openid-connect-em-php): tela de consentimento, códigos, renovação, cadastro de aplicativos. O Passport traz tudo.

```bash
php artisan install:api --passport
```

Ele tem chaves para guardar, tabelas a mais e mais jeitos de configurar errado. Não o escolha por parecer mais profissional.

## O que fica

- [ ] Escolhi pelo público, e o Sanctum era o padrão.
- [ ] Toda ficha tem nome, prazo e habilidades.
- [ ] A rota de entrar tem limite de tentativas.
- [ ] No navegador, cookie. No aplicativo, o cofre do celular.

> [!nao] Onde o aplicativo guarda a ficha?
>
> No cofre do sistema: *Keychain* no iPhone, *Keystore* no Android. Nunca em um arquivo comum.

> [!atencao] Lembre assim
>
> Uma chave com etiqueta para a irmã. Portaria só para quem tem um prédio.
