> [!definicao]
>
> O **Laravel** é um *framework*: um projeto que já vem com as partes repetidas de todo site prontas e ligadas umas às outras. Você escreve o que é só seu, nos lugares que ele combinou.

> [!analogia] A cozinha montada
>
> Dá para abrir um restaurante comprando fogão, pia, exaustor e encanamento separados, e chamar cada instalador. Ou alugar uma **cozinha montada**: tudo no lugar, testado junto, com a planta na parede. Você chega e cozinha. Em troca, a pia fica onde a planta diz. Quem insiste em mudar a pia de lugar passa mais tempo com o encanador do que com as panelas.

```animacao
cozinha-montada-php
```

## O que você já fez à mão

Nos módulos anteriores, montamos quase tudo isto com PHP puro:

| À mão | No Laravel |
| --- | --- |
| Um `index.php` e um roteador | `routes/web.php` |
| `require` de um arquivo com HTML | Blade |
| PDO e um repositório | Eloquent |
| Ficha contra CSRF | `@csrf`, conferida sozinha |
| Sessão, login, hash de senha | Um kit pronto |
| Um arquivo de configuração | `config/` e `.env` |

Por isso valeu a pena fazer. Quando algo der errado, você sabe **o que** o Laravel está fazendo por baixo.

## Biblioteca ou framework

- **Biblioteca**: você chama. `Carbon::now()`.
- **Framework**: ele chama. Você escreve uma função e diz “quando alguém pedir `/flores`, use esta”.

Uma página inteira:

```php routes/web.php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/flores', function () {
    return ['rosa' => 550, 'lírio' => 1200];
});
```

Rodando com `php routes/web.php`:

```text saída
HTTP/1.1 200 OK
Content-Type: application/json
{"rosa":550,"l\u00edrio":1200}
```

Devolvi uma lista. Ele percebeu e respondeu em JSON, com o cabeçalho certo.

## Versões

Sai uma versão grande **por ano**, no começo do ano. Cada uma recebe correções por 18 meses e consertos de segurança por dois anos.

| Versão | Saiu | Segurança até | PHP |
| --- | --- | --- | --- |
| 11 | Março de 2024 | Encerrada em março de 2026 | 8.2 a 8.4 |
| 12 | Fevereiro de 2025 | Fevereiro de 2027 | 8.2 a 8.5 |
| **13** | Março de 2026 | Março de 2028 | 8.3 a 8.6 |

Este curso usa a 13. Muito texto da internet é da 8 ou da 9, com arquivos que nem existem mais. Confira a data.

## Em volta dele

Um grupo de projetos da mesma casa, que você liga conforme precisar:

- **Sanctum** e **Passport**: acesso de APIs.
- **Horizon**: painel das filas.
- **Livewire** e **Inertia**: telas vivas.
- **Telescope** e **Pulse**: ver o que acontece por dentro.
- **Octane**: manter o programa na memória.

## Laravel ou Symfony

São os dois grandes. O Laravel decide mais por você e chega rápido a algo funcionando. O Symfony deixa mais explícito e pede mais configuração. Eles não são rivais por inteiro: o Laravel **usa** várias peças do Symfony por dentro.

## Quando não usar

- Uma página com um formulário de contato.
- Um site de conteúdo que alguém vai editar: WordPress resolve antes.
- Você ainda está aprendendo PHP. O Laravel esconde muita coisa, e o erro de quem não sabe a base parece mágica ruim.

## O que fica

- [ ] Sei dizer o que o framework faz por mim, item por item.
- [ ] Confiro a versão antes de copiar um exemplo.
- [ ] Sigo a convenção, a não ser que tenha um motivo.

> [!nao] É lento?
>
> Uma página simples leva alguns milésimos a mais que em PHP puro. Quase sempre o que pesa é o **banco**. Há sites enormes em Laravel.

> [!atencao] Lembre assim
>
> A cozinha já está montada. Chegue e cozinhe.
