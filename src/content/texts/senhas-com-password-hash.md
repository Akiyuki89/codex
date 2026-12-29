> [!definicao]
>
> Um **hash de senha** é o resultado de uma conta que só anda para a frente: da senha se chega ao hash, e do hash não se volta à senha. É ele que vai para o banco, e não a senha.

> [!analogia] O café moído
>
> Moer é fácil: grão entra, pó sai. **Desmoer** ninguém consegue. Se alguém roubar a lata de pó, não leva os grãos. Para saber se um saco de grãos é igual ao de ontem, você mói um pouco **do mesmo jeito** e compara o pó. E a cada saco o moleiro junta uma pitada diferente de canela: dois sacos iguais dão pós diferentes, e ninguém descobre só de olhar.

```animacao
cafe-moido-php
```

## Por que tanto cuidado

As pessoas repetem senhas. Se o banco da floricultura vazar com as senhas escritas, quem levou entra no **e-mail** da Marta. O estrago não é na loja. É na vida dela.

## Guardar

```php guardar.php
<?php
declare(strict_types=1);

$hash = password_hash('girassol azul de maio', PASSWORD_DEFAULT);

echo $hash, "\n";
echo strlen($hash), " letras\n\n";
echo password_hash('girassol azul de maio', PASSWORD_DEFAULT), "\n";
```

Rodando com `php guardar.php`:

```text saída
$2y$12$FXJLZj85p4hVXw7YdX2S1.XfOPJMGnBvQ9cMNkFqtK0XReN9MvQ1K
60 letras

$2y$12$8zrlWfMpjD244a2xM6qWf.LNxdZjWZmZQdztTLrw1ZysFtyO3Tbj6
```

A mesma senha deu dois hashes. A diferença é o **sal**, um pedaço sorteado que entra na conta. Ele fica guardado dentro do próprio texto, com o nome do método (`2y`, o bcrypt) e o custo (`12`). Você não precisa cuidar de nada disso.

Na tabela, use `VARCHAR(255)`: métodos futuros podem ser mais compridos.

## Conferir

```php conferir.php
<?php
declare(strict_types=1);

$hash = password_hash('girassol azul de maio', PASSWORD_DEFAULT);

var_dump(password_verify('girassol azul de maio', $hash));
var_dump(password_verify('Girassol azul de maio', $hash));
```

Rodando com `php conferir.php`:

```text saída
bool(true)
bool(false)
```

Não compare hashes com `===`. O sal muda, e a comparação daria sempre falso.

## Por que não md5

```php tempo.php
<?php
declare(strict_types=1);

$inicio = hrtime(true);
for ($i = 0; $i < 100_000; $i++) {
    hash('sha256', "senha$i");
}
$rapido = (hrtime(true) - $inicio) / 100_000;

$inicio = hrtime(true);
password_hash('senha', PASSWORD_DEFAULT);
$lento = hrtime(true) - $inicio;

printf("cerca de %s vezes mais lento\n", number_format(10 ** floor(log10($lento / $rapido)), 0, ',', '.'));
```

Rodando com `php tempo.php`:

```text saída
cerca de 1.000.000 vezes mais lento
```

A lentidão é **de propósito**. Para quem entra na loja, um quarto de segundo não faz diferença. Para quem roubou a tabela e quer tentar bilhões de palavras, faz toda.

## bcrypt ou Argon2id

`PASSWORD_DEFAULT` hoje é bcrypt, e serve muito bem. O `PASSWORD_ARGON2ID` também gasta **memória**, o que atrapalha quem usa placas de vídeo para testar senhas. Se o seu PHP o tiver, é uma ótima escolha:

```php
$hash = password_hash($senha, PASSWORD_ARGON2ID);
```

Um detalhe do bcrypt: ele só olha os primeiros **72 bytes**. O que vier depois é ignorado.

```php limite.php
<?php
declare(strict_types=1);

$base = str_repeat('a', 72);
$hash = password_hash($base . 'fim um', PASSWORD_BCRYPT);

var_dump(password_verify($base . 'outro fim', $hash));
```

Rodando com `php limite.php`:

```text saída
bool(true)
```

Quase ninguém digita isso. Mas é bom limitar o campo, ou usar Argon2id.

## Modernizar sem incomodar ninguém

Você só vê a senha quando a pessoa entra. É a hora de refazer o hash antigo:

```php rehash.php
<?php
declare(strict_types=1);

$antigo = password_hash('girassol azul de maio', PASSWORD_BCRYPT, ['cost' => 10]);

if (password_verify('girassol azul de maio', $antigo)
    && password_needs_rehash($antigo, PASSWORD_DEFAULT)) {
    $novo = password_hash('girassol azul de maio', PASSWORD_DEFAULT);
    echo substr($antigo, 0, 7), ' virou ', substr($novo, 0, 7), "\n";
}
```

Rodando com `php rehash.php`:

```text saída
$2y$10$ virou $2y$12$
```

## Que senha pedir

As recomendações mudaram. O NIST, referência no assunto, hoje diz:

- [ ] **Comprimento** vale mais que símbolo. Pelo menos 15 letras se a senha for a única barreira; 8 se houver segundo fator.
- [ ] Aceite frases, espaços e pelo menos 64 letras.
- [ ] Não exija “uma maiúscula, um número e um símbolo”.
- [ ] Não obrigue a trocar a cada noventa dias. Troque quando houver suspeita.
- [ ] Recuse as que já vazaram ou são óbvias.
- [ ] Deixe **colar**, para o gerenciador de senhas funcionar.

> [!nao] E se eu herdei md5?
>
> Não espere cada pessoa entrar. Aplique `password_hash` **sobre** o md5 de todas, em uma noite, e marque a coluna. Quando a pessoa entrar, confira pelo caminho duplo e grave o hash limpo.

> [!atencao] Lembre assim
>
> Guarde o pó. Para conferir, moa de novo e compare.
