> [!definicao]
>
> **Exagero** é a estrutura que não protege nenhuma regra nem facilita nenhum teste. Ela custa leitura todos os dias, e o benefício é hipotético.

> [!analogia] O condomínio com sete portões
>
> O primeiro portão evita ladrão. O segundo separa a garagem. Do terceiro ao sétimo, ninguém lembra o porquê, e todos têm chave diferente. O morador chega com compras e **deixa os cinco escorados** com um tijolo. Portão demais acaba em portão nenhum.

```animacao
sete-portoes-php
```

## 1. Interface por reflexo

```php
interface CalculadoraDeFreteInterface { public function calcular(Pedido $p): Dinheiro; }
final class CalculadoraDeFrete implements CalculadoraDeFreteInterface { /* três somas */ }
```

A conta não fala com o mundo e não terá outra versão. Use a classe. Se um dia houver duas, o editor extrai a interface em um minuto.

Este programa lista as suas interfaces e quem as cumpre:

```php interfaces.php
<?php

require 'vendor/autoload.php';

foreach (['src', 'tests'] as $pasta) {
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($pasta)) as $arquivo) {
        if ($arquivo->getExtension() === 'php') {
            require_once $arquivo->getPathname();
        }
    }
}

$minhas = array_filter(get_declared_interfaces(), fn (string $i): bool => str_starts_with($i, 'Nino\\'));
sort($minhas);

foreach ($minhas as $interface) {
    $quem = array_filter(get_declared_classes(), fn (string $c): bool => is_subclass_of($c, $interface));
    printf("%-28s %d  %s\n", new ReflectionClass($interface)->getShortName(), count($quem), implode(', ', array_map(fn ($c) => new ReflectionClass($c)->getShortName(), $quem)));
}
```

Rodando com `php interfaces.php`:

```text saída
Avisos                       2  AvisosNoTerminal, EmMemoria
Catalogo                     2  CatalogoPdo, EmMemoria
Pedidos                      2  PedidosPdo, EmMemoria
Relogio                      2  RelogioDoSistema, EmMemoria
Transacao                    2  TransacaoPdo, EmMemoria
CalculadoraDeFreteInterface  1  CalculadoraDeFrete
```

As portas têm duas: a de verdade e a de teste. A `CalculadoraDeFreteInterface` tem uma. É a candidata a sumir.

## 2. O caso de uso carteiro

```php
final readonly class BuscarFlor
{
    public function __construct(private Flores $flores) {}

    public function __invoke(int $id): Flor
    {
        return $this->flores->comId($id);
    }
}
```

Recebe e repassa. Nenhuma regra, nenhuma ordem de passos. O controlador pode perguntar ao repositório, ou a uma classe de consulta, sem intermediário.

## 3. As quatro cópias

`FlorRequest` → `CriarFlorDTO` → `Flor` → `FlorModel`, com os mesmos cinco campos e três mapeadores. Um campo novo mexe em sete arquivos.

Copie quando os formatos **forem diferentes**, ou quando houver motivo para que mudem em ritmos diferentes. Se há meses são gêmeos, junte dois deles.

## 4. O domínio que só obedece

As pastas estão certas, há porta e adaptador, e o `Pedido` tem apenas getters e setters. As regras estão todas em `PedidoService`. É a forma sem o conteúdo, e o pior negócio: paga-se o custo inteiro, sem o benefício.

## 5. Interface de entrada para cada caso de uso

`FazerPedidoInputPort`, `FazerPedidoInteractor`, `FazerPedidoOutputPort`, `FazerPedidoPresenter`, `FazerPedidoViewModel`. Vem do livro, que fala de sistemas enormes em linguagens compiladas. Em PHP, na web, o controlador chama a classe e monta o JSON.

## 6. Proibições sagradas

“O domínio não pode usar **nenhuma** biblioteca.” E alguém reescreve, à mão e com defeitos, a geração de UUID. A regra é sobre depender de coisas **instáveis** e do lado de fora. Uma biblioteca pequena, pura e estável não fere ninguém.

## 7. O barramento sem passageiros

Um `CommandBus` para chamar, no mesmo processo, a única classe que atende. Agora “ir para a definição” no editor leva ao barramento, e não ao código. Vale quando você **usa** o que ele oferece: middlewares em volta de tudo, ou envio para a fila.

## Como apagar

1. Veja quem usa: pelo editor, ou com `grep -r`.
2. Troque o tipo da interface pelo da classe.
3. Rode os testes.
4. Apague o arquivo.

Um pedido de mudança que só remove linhas é um dos melhores presentes para o time.

## A pergunta única

Para cada camada, interface ou cópia: “**o que piora se eu tirar isto?**” Se a resposta for um teste que fica lento, uma regra que vaza, um framework que entra no domínio, fica. Se for “o desenho do livro”, sai.

## O que fica

- [ ] Toda interface tem um motivo que sei dizer.
- [ ] Os casos de uso têm ao menos uma decisão ou dois passos.
- [ ] As regras estão nas entidades.
- [ ] Já apaguei uma camada sem sentir falta.

> [!nao] E a consistência? “Todo módulo tem que ser igual”
>
> Ajuda quem procura um arquivo. Mas um cadastro com treze arquivos por consistência ensina o time a criar arquivos sem pensar. Tenha dois formatos: o simples e o com regras. E escreva quando usar cada um.

> [!atencao] Lembre assim
>
> Sete portões, cinco tijolos. Fique com os dois que protegem.
