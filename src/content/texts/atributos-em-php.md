> [!definicao]
>
> Um **atributo** é uma informação presa a uma classe, método, propriedade ou parâmetro. O PHP o guarda, e outro programa o lê para decidir o que fazer.

> [!analogia] A plaquinha “frágil”
>
> Na caixa vai uma plaquinha: “FRÁGIL”. Ela **não segura** a caixa, não põe espuma e não dirige devagar. Só avisa. Quem trabalha é o carregador, que leu. Se o carregador não lê placas, ou não conhece aquela, a caixa cai do mesmo jeito. O atributo é a plaquinha.

```animacao
plaquinha-fragil-php
```

## Os que já vêm

```php prontos.php
<?php
declare(strict_types=1);

#[\Deprecated('use calcularFrete()', since: '2.0')]
function frete(int $km): int
{
    return 5 + $km;
}

function entrar(string $email, #[\SensitiveParameter] string $senha): never
{
    throw new RuntimeException('não conferiu');
}

echo frete(3), "\n";

try {
    entrar('marta@flores.example', 'rosa123');
} catch (RuntimeException $erro) {
    echo preg_replace('#/\S+/#', '', $erro->getTraceAsString()), "\n";
}
```

Rodando com `php prontos.php`:

```text saída
Deprecated: Function frete() is deprecated since 2.0, use calcularFrete() in prontos.php on line 15
8
#0 prontos.php(18): entrar('marta@flores.ex...', Object(SensitiveParameterValue))
#1 {main}
```

| Atributo | Quem lê, e o que faz |
| --- | --- |
| `#[\Deprecated]` | O PHP avisa ao usar |
| `#[\SensitiveParameter]` | O PHP esconde o valor nos erros |
| `#[\Override]` | O PHP confere que o método existe na mãe |
| `#[\NoDiscard]` | O PHP avisa se a resposta for jogada fora |

Olhe o caminho do erro: no lugar da senha há um objeto. Sem o atributo, ela iria para o registro, à vista de quem o lê.

## Criar o seu

Um atributo é uma classe com `#[Attribute]` em cima:

```php rotas.php
<?php
declare(strict_types=1);

#[Attribute(Attribute::TARGET_METHOD)]
final readonly class Rota
{
    public function __construct(public string $caminho, public string $acao = 'GET') {}
}

final class Pedidos
{
    #[Rota('/pedidos')]
    public function listar(): string
    {
        return 'lista';
    }

    #[Rota('/pedidos', acao: 'POST')]
    public function criar(): string
    {
        return 'criado';
    }

    public function semRota(): void {}
}

$classe = new ReflectionClass(Pedidos::class);
foreach ($classe->getMethods() as $metodo) {
    foreach ($metodo->getAttributes(Rota::class) as $atributo) {
        $rota = $atributo->newInstance();
        echo "$rota->acao $rota->caminho => {$metodo->name}()\n";
    }
}
```

Rodando com `php rotas.php`:

```text saída
GET /pedidos => listar()
POST /pedidos => criar()
```

O laço de baixo é o **carregador**: procura métodos com a plaquinha `Rota` e monta uma tabela. É assim que Symfony e, desde pouco tempo, partes do Laravel descobrem as suas rotas, comandos e testes. A leitura usa [reflexão](/conceitos/reflexao-em-php).

## Só valores fixos

Dentro dos parênteses cabem textos, números, constantes, enums e `new`. Nada de variáveis: a plaquinha é escrita quando o código é escrito.

## Antes do PHP 8

As mesmas coisas iam em comentários: `/** @Route("/pedidos") */`. Um erro de digitação ali não era notado por ninguém. Hoje, `#[Rota(caminh: '/x')]` dá erro quando for lido.

- [ ] Sei quem lê cada atributo do meu projeto
- [ ] A informação é **sobre** o código, e não uma regra da loja

> [!nao] Atributo ou configuração?
>
> Rota perto do método que responde é cômodo. Uma lista de cinquenta permissões espalhadas em cinquenta arquivos é difícil de conferir. Pense em quem vai precisar ver o conjunto.

> [!atencao] Esquecer o `use` no topo
>
> `#[Rota]` sem importar a classe certa não dá erro: ninguém a encontra, e a rota simplesmente não existe. Se “não faz nada”, confira o nome completo.
