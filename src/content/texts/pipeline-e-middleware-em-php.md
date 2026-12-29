> [!definicao]
>
> Um **pipeline** é uma sequência de etapas por onde um valor passa, sendo transformado. Um **middleware** é uma etapa que também controla se as próximas acontecem, e vê o resultado na volta.

> [!analogia] A cancela do pedágio e a esteira da fábrica
>
> Na **esteira**, a garrafa é lavada, enchida, tampada, rotulada. Cada máquina recebe da anterior. No **pedágio**, há alguém que decide: “pode passar” ou “volte daqui”. E, na volta da viagem, você cruza as mesmas cancelas, na ordem contrária.

```animacao
esteira-e-pedagio-php
```

## A esteira

O operador `|>`, que chegou no PHP 8.5, entrega o valor da esquerda à função da direita:

```php esteira.php
<?php

$apelido = '  Buquê de LÍRIOS & Rosas  '
    |> trim(...)
    |> mb_strtolower(...)
    |> (fn (string $t): string => strtr($t, ['ê' => 'e', 'í' => 'i', '&' => 'e']))
    |> (fn (string $t): string => preg_replace('/[^a-z0-9]+/', '-', $t));

echo $apelido, "\n";
```

Rodando com `php esteira.php`:

```text saída
buque-de-lirios-e-rosas
```

Lê-se de cima para baixo. Sem ele, seria `preg_replace(..., strtr(mb_strtolower(trim(...))))`, que se lê de dentro para fora.

Quando as etapas são escolhidas em tempo de execução, uma lista e um `array_reduce` resolvem:

```php
$preco = array_reduce($regras, fn (int $valor, callable $regra): int => $regra($valor), $precoCheio);
```

## O pedágio

Aqui, cada etapa recebe a requisição **e o próximo**. Ela decide se o chama:

```php cebola.php
<?php

final readonly class Requisicao
{
    public function __construct(public string $caminho, public ?string $usuario = null) {}
}

/** Junta as etapas: a primeira da lista é a de fora */
function montar(array $etapas, callable $miolo): callable
{
    return array_reduce(
        array_reverse($etapas),
        fn (callable $proximo, callable $etapa): callable => fn (Requisicao $r): string => $etapa($r, $proximo),
        $miolo,
    );
}

$registrar = function (Requisicao $r, callable $proximo): string {
    echo "→ {$r->caminho}\n";
    $resposta = $proximo($r);
    echo "← $resposta\n";

    return $resposta;
};

$exigirLogin = fn (Requisicao $r, callable $proximo): string => $r->usuario === null
    ? '401 entre primeiro'                      // não chama o próximo
    : $proximo($r);

$controlador = function (Requisicao $r): string {
    echo "   montando o painel\n";

    return "200 olá, {$r->usuario}";
};

$app = montar([$registrar, $exigirLogin], $controlador);

$app(new Requisicao('/painel', 'Nino'));
$app(new Requisicao('/painel'));
```

Rodando com `php cebola.php`:

```text saída
→ /painel
   montando o painel
← 200 olá, Nino
→ /painel
← 401 entre primeiro
```

Na segunda visita, “montando o painel” não aparece. O `$exigirLogin` respondeu e ninguém mais foi chamado. E o `$registrar`, que está por fora, viu as duas respostas.

A função `montar` tem dez linhas e é, sem tirar nada, o que o Laravel e o Slim fazem.

## A ordem

Registrar por fora de tudo: assim ele vê até as recusas. Limite de tentativas **antes** do login, ou cada tentativa custa um cálculo de senha. Compressão bem por fora, porque age no texto final.

## PSR-15

Para que um middleware sirva em qualquer framework, existe um contrato:

```php
interface MiddlewareInterface
{
    public function process(ServerRequestInterface $request, RequestHandlerInterface $handler): ResponseInterface;
}
```

Slim, Mezzio e outros usam. O Laravel e o Symfony têm o seu próprio jeito, parecido.

## Não é só para web

A mesma cebola serve a:

- **Casos de uso**: abrir transação, registrar, validar, em volta de qualquer um.
- **Filas**: não deixar dois iguais rodarem ao mesmo tempo.
- **Chamadas a serviços**: assinar, repetir, medir. O Guzzle é feito assim.

No Laravel, `Pipeline::send($pedido)->through([...])->thenReturn()` usa a mesma peça fora das rotas.

## Esteira ou pedágio?

| | Pipeline | Middleware |
| --- | --- | --- |
| Cada etapa | Transforma e devolve | Decide e chama o próximo |
| Pode parar | Só com exceção | Sim |
| Vê a volta | Não | Sim |

## O exagero

Regra de negócio não mora em middleware. Se o desconto é aplicado “em algum lugar da cebola”, ninguém o encontra. Ali fica o que vale para **muitas** rotas e não fala do Nino: login, registro, limite, idioma.

## O que fica

- [ ] Sei montar uma cebola de dez linhas.
- [ ] A ordem das etapas foi escolhida.
- [ ] Cada uma faz uma coisa e se testa sozinha.
- [ ] Nenhuma regra do negócio escondida ali.

> [!nao] O `|>` aceita função com dois parâmetros?
>
> Ele passa um valor só. Para o resto, uma arrow function entre parênteses, como acima. No PHP 8.6, há também a aplicação parcial: `strtr(?, $troca)`.

> [!atencao] Lembre assim
>
> Na esteira tudo segue. No pedágio, alguém decide, e na volta você passa por ele de novo.
