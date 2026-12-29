> [!definicao]
>
> **DRY** pede que cada conhecimento tenha um lugar só. **KISS** pede a solução mais simples que funcione. **YAGNI**, do inglês “você não vai precisar disso”, pede para não construir agora o que talvez seja útil um dia.

> [!analogia] A mala do fim de semana
>
> Três dias na praia. Levar duas escovas de dente é repetir. Levar a **prancha de neve**, “vai que”, é outra coisa. E costurar uma mala especial com compartimento para tudo, quando a mochila serve, é a terceira. A mala boa é a que você carrega sem perceber.

```animacao
mala-do-fim-de-semana-php
```

## DRY: o conhecimento, e não as letras

A regra “acima de 150 reais, frete grátis” aparece no carrinho, no e-mail e no relatório. Ela mudou para 200, e alguém esqueceu o relatório. Isso é repetição de **conhecimento**, e é grave. Um lugar só.

Agora veja estas duas:

```php
function validarNomeDaFlor(string $n): bool
{
    return strlen($n) > 0 && strlen($n) <= 60;
}

function validarBairro(string $b): bool
{
    return strlen($b) > 0 && strlen($b) <= 60;
}
```

São letras iguais, por **coincidência**. Mudam por motivos diferentes. Se você juntar em uma `validarTexto60`, no dia em que o bairro aceitar 100, aparece um parâmetro. Depois outro. O fim é este:

```php
function validarTexto(string $t, int $max = 60, bool $aceitaVazio = false, ?string $tipo = null, bool $legado = false): bool
```

A pergunta que decide: **se uma mudar, a outra tem de mudar junto?** Se sim, junte. Se não, deixe as duas em paz.

## A abstração errada custa mais que a cópia

Copiar é barato e fácil de desfazer: junta-se depois. Uma abstração errada tem vinte lugares pendurados nela, e ninguém tem coragem de separar.

Por isso a **regra de três**: na primeira vez, escreva. Na segunda, faça careta e copie. Na terceira, junte. Só na terceira dá para ver o que é igual de verdade.

## KISS: simples

```php simples.php
<?php

// Complicado: uma fábrica de estratégias para somar
interface Somador
{
    public function somar(array $n): int;
}

final class SomadorPadrao implements Somador
{
    public function somar(array $n): int
    {
        return array_reduce($n, fn (int $a, int $b): int => $a + $b, 0);
    }
}

final class FabricaDeSomador
{
    public static function criar(string $tipo = 'padrao'): Somador
    {
        return match ($tipo) {
            'padrao' => new SomadorPadrao(),
        };
    }
}

echo FabricaDeSomador::criar()->somar([550, 1200]), "\n";

// Simples
echo array_sum([550, 1200]), "\n";
```

Rodando com `php simples.php`:

```text saída
1750
1750
```

Simples não quer dizer curto. Um ternário dentro de outro é curto e ninguém lê. Simples é **poucas coisas para guardar na cabeça** ao mesmo tempo.

Pergunte antes: o PHP já faz? O framework já faz? Dá para resolver com uma tabela no banco, ou com uma planilha?

## YAGNI: ainda não

“E se um dia vendermos em dólar? E se tiver duas lojas? E se trocarmos o MySQL?”

Cada “e se” vira uma interface, um parâmetro, um arquivo. Você paga hoje, em código para ler e testar. E, quando o dia chega, quase sempre a necessidade é **outra**: não era dólar, era parcelamento.

| Faça já | Espere |
| --- | --- |
| Guardar dinheiro em centavos | Suporte a cinco moedas |
| Guardar data com fuso | Tela para escolher o fuso |
| Um lugar só para o frete | Motor de regras configurável |

A coluna da esquerda é barata agora e **caríssima** de mudar depois. É a exceção ao YAGNI: o que mexe em dados já gravados merece cuidado cedo.

## Quando brigam

DRY empurra para juntar. KISS e YAGNI seguram. Em geral, nesta ordem: que funcione, que se entenda, que não se repita. Um pouco de cópia que se lê vale mais que uma abstração que se decifra.

## O que fica

- [ ] Cada **regra** do negócio está em um lugar só.
- [ ] Só juntei o que muda pelo mesmo motivo.
- [ ] Nenhuma interface “para o futuro”.
- [ ] Dinheiro, datas e identificadores foram bem escolhidos cedo.

> [!nao] E em testes?
>
> Repita sem medo. Um teste que se lê de cima a baixo, com os números à vista, vale mais que três que dividem um método misterioso.

> [!atencao] Lembre assim
>
> Uma escova só, a mochila mesmo, e a prancha de neve fica em casa.
