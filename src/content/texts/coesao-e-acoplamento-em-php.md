> [!definicao]
>
> **Coesão** mede o quanto as coisas de dentro de uma classe pertencem ao mesmo assunto. **Acoplamento** mede o quanto uma classe depende de detalhes de outra. Boa coesão e pouco acoplamento deixam o código fácil de mudar.

> [!analogia] O estojo e o cabo soldado
>
> No estojo de costura ficam agulha, linha e tesoura: usam-se **juntas**. Ninguém guarda ali o alicate. Isso é coesão. Agora, o abajur: se o fio é **soldado** na parede, trocar o abajur é quebrar o reboco. Com uma tomada no meio, leva dez segundos. Isso é acoplamento.

```animacao
estojo-e-cabo-soldado-php
```

## Uma mudança, quantos arquivos?

É a pergunta que mede as duas coisas de uma vez. “O frete passou a depender do bairro.” Se você mexe em uma classe, ótimo. Se mexe em nove, a regra do frete está espalhada (pouca coesão), ou todo mundo conhece os detalhes dela (muito acoplamento).

## Baixa coesão

```php
final class PedidoUtil
{
    public function calcularFrete(Endereco $e, int $gramas): int {}
    public function formatarCpf(string $cpf): string {}
    public function enviarEmail(string $para, string $texto): void {}
    public function gerarPdf(Pedido $p): string {}
}
```

Quatro assuntos. Só estão juntos porque alguém não sabia onde pôr. O nome entrega: `Util`, `Helper`, `Manager`, `Common`.

## Alto acoplamento

```php vitrine.php
<?php

final class Endereco
{
    public function __construct(public string $bairro) {}
}

final class Cliente
{
    public function __construct(public Endereco $endereco) {}
}

final class Pedido
{
    public function __construct(private Cliente $cliente) {}

    public function cliente(): Cliente
    {
        return $this->cliente;
    }

    public function bairroDaEntrega(): string
    {
        return $this->cliente->endereco->bairro;
    }
}

final class Frete
{
    public function acoplado(Pedido $pedido): int
    {
        // sabe que pedido tem cliente, que tem endereço, que tem bairro
        return $pedido->cliente()->endereco->bairro === 'Centro' ? 0 : 1200;
    }

    public function solto(string $bairro): int
    {
        return $bairro === 'Centro' ? 0 : 1200;
    }
}

$pedido = new Pedido(new Cliente(new Endereco('Centro')));
$frete = new Frete();

echo $frete->acoplado($pedido), ' ', $frete->solto($pedido->bairroDaEntrega()), "\n";
```

Rodando com `php vitrine.php`:

```text saída
0 0
```

Um dia a Marta pede para entregar na casa da mãe. O endereço passa do cliente para o pedido. A versão acoplada quebra, junto com as outras vinte que faziam o mesmo caminho. Na solta, muda só `bairroDaEntrega`.

A regra tem nome, **lei de Deméter**: fale com os seus vizinhos, e não com os vizinhos dos vizinhos. Três setas seguidas atravessando objetos **diferentes** são um sinal. (Uma cadeia no mesmo objeto, como a de uma consulta, não conta.)

## Tipos de grude, do pior ao melhor

| Grude | Exemplo |
| --- | --- |
| Mexer por dentro | Ler a tabela de outro módulo |
| Estado global | `$GLOBALS`, `static`, sessão |
| Parâmetro de controle | `salvar($x, modo: 3)`: o outro sabe como você funciona |
| Objeto grande demais | Recebe o `Pedido` inteiro para usar o bairro |
| Só o necessário | Recebe `string $bairro` |
| Mensagem | “Pedido pago”: nem sabe quem ouve |

O primeiro é o mais caro, e o mais comum em sistemas grandes: dois módulos lendo as mesmas tabelas. Ninguém mais muda uma coluna.

## O grude invisível

Duas classes podem não se citar e ainda assim depender uma da outra: precisam ser chamadas **em ordem**, ou as duas têm o mesmo número copiado. É o pior de achar, porque o editor não mostra. Se `calcular()` só funciona depois de `carregar()`, faça `carregar()` devolver o que `calcular` precisa.

## Não exagere

Separar tudo em pedaços minúsculos aumenta o número de ligações. Se para entender uma venda você abre quatorze arquivos de dez linhas, a coesão caiu: o que muda junto foi parar longe.

E nem todo acoplamento é ruim. Depender do `DateTimeImmutable` não machuca, porque ele não muda. Preocupe-se em depender do que **muda muito**.

## O que fica

- [ ] Cada classe tem um assunto que se diz em uma frase.
- [ ] Os métodos recebem o que usam.
- [ ] Nenhum módulo lê a tabela do outro.
- [ ] Mudança pequena, poucos arquivos.

> [!nao] Como medir?
>
> O histórico conta. `git log` mostra quais arquivos mudam sempre juntos. Se estão em pastas distantes, há um grude ali. Ferramentas como o Deptrac desenham quem depende de quem.

> [!atencao] Lembre assim
>
> Agulha com linha, no mesmo estojo. E tomada no fio do abajur.
