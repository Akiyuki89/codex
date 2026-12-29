> [!definicao]
>
> O **singleton** é um padrão em que a própria classe garante que só exista um objeto dela e oferece um jeito de pegá-lo em qualquer ponto do programa.

> [!analogia] O caderno pendurado na praça
>
> Um caderno só para a cidade, preso com corrente no meio da praça. Qualquer um lê, qualquer um **escreve**. De manhã, o preço da rosa era 5. À tarde, está 7, e ninguém sabe quem mudou. Quem quer ensaiar uma conta estraga a dos outros. O problema não é haver um caderno só. É ele estar na praça.

```animacao
caderno-na-praca-php
```

## Como é

```php singleton.php
<?php

final class Configuracao
{
    private static ?self $unica = null;

    /** @var array<string, mixed> */
    private array $valores = ['frete' => 1200];

    private function __construct() {}

    public static function getInstance(): self
    {
        return self::$unica ??= new self();
    }

    public function ler(string $chave): mixed
    {
        return $this->valores[$chave];
    }

    public function mudar(string $chave, mixed $valor): void
    {
        $this->valores[$chave] = $valor;
    }
}

final class Caixa
{
    public function total(int $flores): int
    {
        return $flores + Configuracao::getInstance()->ler('frete');
    }
}

function teste_domingo_sem_frete(): bool
{
    Configuracao::getInstance()->mudar('frete', 0);

    return (new Caixa())->total(1000) === 1000;
}

function teste_frete_comum(): bool
{
    return (new Caixa())->total(1000) === 2200;
}

echo 'na ordem A: ', teste_frete_comum() ? 'passou' : 'FALHOU', ', ', teste_domingo_sem_frete() ? 'passou' : 'FALHOU', "\n";
echo 'na ordem B: ', teste_domingo_sem_frete() ? 'passou' : 'FALHOU', ', ', teste_frete_comum() ? 'passou' : 'FALHOU', "\n";
```

Rodando com `php singleton.php`:

```text saída
na ordem A: passou, passou
na ordem B: passou, FALHOU
```

Os dois testes estão certos. Um **sujou** o outro. Com quinhentos testes, você perde um dia procurando.

## O que ele estraga

- **Esconde.** `new Caixa()` parece não precisar de nada. Precisa, e você só descobre lendo por dentro.
- **Prende.** Para usar outra configuração, não há por onde entrar.
- **Suja.** O estado passa de um teste para outro.
- **Vaza entre pessoas.** No PHP comum, ele morre com a requisição. No [Octane](/conceitos/laravel-octane) ou em um trabalhador de fila, ele vive dias, e o que era da Marta aparece para o João.
- **Um hoje, dois amanhã.** “Só existe um banco.” Até o dia da segunda loja.

## No lugar

A classe não precisa saber que é única. Quem monta o sistema cria **um** objeto e o passa a todos:

```php injetado.php
<?php

final readonly class Configuracao
{
    public function __construct(public int $frete) {}
}

final readonly class Caixa
{
    public function __construct(private Configuracao $config) {}

    public function total(int $flores): int
    {
        return $flores + $this->config->frete;
    }
}

$producao = new Configuracao(frete: 1200);
$caixa = new Caixa($producao);
$relatorio = new Caixa($producao);          // o MESMO objeto, sem getInstance

echo $caixa->total(1000), ' ', (new Caixa(new Configuracao(frete: 0)))->total(1000), "\n";
```

Rodando com `php injetado.php`:

```text saída
2200 1000
```

O `singleton()` do contêiner do Laravel é isto: ele guarda um e entrega sempre o mesmo. Tem o mesmo nome e não tem o problema, porque a **classe** continua comum, e o teste passa outra.

## O caso que sobra

Os enums são instâncias únicas, criadas pela linguagem, e **sem estado que muda**. Nenhum problema. O que dói no singleton é o par: acesso de qualquer lugar **mais** estado que muda. Tire um dos dois, e ele fica inofensivo.

## Tenho um projeto cheio deles

1. Escolha uma classe que usa o singleton.
2. Dê a ela um parâmetro no construtor, com o antigo como padrão: `?Configuracao $config = null` e `$config ?? Configuracao::getInstance()`.
3. Os testes novos já passam o seu.
4. Vá subindo, até só a entrada do programa chamar `getInstance()`.
5. Troque por um `new`, e apague.

## O que fica

- [ ] Nenhum `getInstance` novo.
- [ ] As dependências aparecem no construtor.
- [ ] Os testes passam em qualquer ordem.
- [ ] “Um só” é decisão de quem monta.

> [!nao] E a conexão com o banco?
>
> Quer-se uma só, sim. O contêiner cuida. A classe da conexão não precisa se proteger de ser criada duas vezes.

> [!atencao] Lembre assim
>
> Um caderno só, tudo bem. Mas na gaveta de quem usa, e não na praça.
