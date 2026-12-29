> [!definicao]
>
> O Laravel separa a **configuração** em duas camadas. O arquivo `.env` guarda o que é próprio de cada máquina, como senhas. A pasta `config/` transforma isso em opções com nome, tipo e valor padrão, que o código usa.

> [!analogia] A receita e o fogão
>
> A receita diz: “forno médio, 40 minutos”. É igual em todas as cozinhas. O que muda é o **fogão**: no da filial, “médio” é o número 3; no da matriz, o 5. Então cola-se um bilhete em cada fogão. Ninguém reescreve o livro de receitas porque o fogão é outro.

```animacao
receita-e-fogao-php
```

## As duas camadas

```ini .env
APP_ENV=local
APP_DEBUG=true
CARTAO_CHAVE=chave-de-teste-123
ENTREGA_ATE=18
```

```php config/loja.php
<?php

return [
    'cartao' => ['chave' => env('CARTAO_CHAVE')],
    'entrega_ate' => (int) env('ENTREGA_ATE', 18),
    'nome' => 'Floricultura do Nino',
];
```

No resto do código, só a segunda camada:

```php
config('loja.entrega_ate');              // 18, como número
config('loja.inexistente', 'padrão');
config()->string('loja.nome');           // erro claro, se não for texto
```

O nome é o arquivo, um ponto e a chave. Crie um arquivo seu para o que é da loja.

## Por que nunca `env()` no código

Na produção, você grava a configuração em um arquivo só, para não ler dezenas a cada pedido:

```bash
php artisan config:cache
```

A partir daí, o Laravel **não abre mais o `.env`**. Veja o que acontece com cada jeito:

```php ver.php
<?php

require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "config('loja.entrega_ate'): ", var_export(config('loja.entrega_ate'), true), "\n";
echo "env('ENTREGA_ATE'):         ", var_export(env('ENTREGA_ATE'), true), "\n";
```

Rodando com `php ver.php`:

```text saída
— sem cache
config('loja.entrega_ate'): 18
env('ENTREGA_ATE'):         '18'
— depois de config:cache
config('loja.entrega_ate'): 18
env('ENTREGA_ATE'):         NULL
```

Funciona em casa e quebra na rua, em silêncio. É um dos enganos mais comuns no Laravel. Procure `env(` fora da pasta `config`:

```bash
grep -rn "env(" app routes resources
```

## O que está valendo?

```bash
php artisan config:show loja
```

```text saída
  loja ...................................................................
  cartao ⇁ chave ...................................... chave-de-teste-123
  entrega_ate ......................................................... 18
  nome .............................................. Floricultura do Nino
```

Cuidado ao colar essa saída em algum lugar: ela mostra as chaves.

## Mudei e nada aconteceu

- [ ] Há cache? `php artisan config:clear`.
- [ ] O servidor de desenvolvimento ou o processador da fila está ligado desde antes? Reinicie: `php artisan queue:restart`.
- [ ] Existe uma variável **do sistema** com o mesmo nome? Ela ganha do `.env`.

## Os ambientes

`APP_ENV` diz onde você está:

```php
if (app()->isProduction()) { … }
if (app()->environment('homologacao')) { … }
```

Use pouco. Se o código faz coisas diferentes na produção, você não está testando o que vai para lá. Prefira uma opção com nome: `config('loja.cobrar_de_verdade')`.

`APP_DEBUG=true` mostra o erro inteiro na tela: caminhos, consultas, valores. Na rua, é sempre `false`.

## Os segredos

O `.env` **não vai para o Git**. O que vai é o `.env.example`, com os nomes e **sem** os valores. Cada variável nova entra lá, na mesma mudança que a criou.

Precisa guardar o arquivo junto do código? Ele pode ir criptografado:

```bash
php artisan env:encrypt --env=production
```

O comando mostra a chave uma vez. Ela vai para o cofre de senhas da equipe. No servidor, `env:decrypt` abre.

## Falhar cedo

Uma variável esquecida só aparece quando alguém tenta comprar. Confira na publicação:

```php
// no boot do AppServiceProvider
if ($this->app->isProduction()) {
    config()->string('loja.cartao.chave');   // para aqui, se faltar
}
```

## O que fica

- [ ] `env()` só aparece em `config/`.
- [ ] `config:cache` está no roteiro de publicação.
- [ ] `.env.example` está em dia.
- [ ] `APP_DEBUG=false` na produção, conferido de fora.

> [!nao] Nos testes
>
> O `phpunit.xml` já define `APP_ENV=testing` e um banco na memória. Se precisar de mais, crie um `.env.testing`. E confira se ele não aponta para o banco de verdade.

> [!atencao] Lembre assim
>
> O livro de receitas é um só. O bilhete é do fogão.
