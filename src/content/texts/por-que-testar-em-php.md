> [!definicao]
>
> Um **teste automatizado** é um pequeno programa que chama o seu código com valores conhecidos e compara a resposta com a esperada. Se for diferente, ele acusa.

> [!analogia] A lista do piloto
>
> O piloto tem trinta anos de voo. Antes de cada decolagem, lê a **mesma lista**: flap, combustível, portas. Não é por não saber. É porque um dia ele estará cansado, com pressa, e vai pular um item. A lista não se cansa. E ninguém pergunta se “compensa” ler antes de decolar.

```animacao
lista-do-piloto-php
```

## Você já testa

Mudou o cálculo do frete, abriu o navegador, preencheu o carrinho, olhou. Isso é testar. O problema é a **centésima** vez. Você confere o que mudou e esquece o resto. E o resto quebrou.

## Um teste, sem ferramenta nenhuma

```php frete.php
<?php
declare(strict_types=1);

function frete(int $km, int $centavos): int
{
    return match (true) {
        $centavos >= 20000 => 0,
        $km <= 5 => 800,
        default => 1500,
    };
}
```

```php conferir.php
<?php
declare(strict_types=1);

require 'frete.php';

function confere(string $nome, int $esperado, int $veio): void
{
    echo $esperado === $veio ? '  ok   ' : ' FALHA ', $nome;
    echo $esperado === $veio ? "\n" : ": esperava $esperado, veio $veio\n";
}

confere('perto custa 8 reais', 800, frete(5, 1000));
confere('longe custa 15', 1500, frete(6, 1000));
confere('acima de 200 é grátis', 0, frete(50, 20000));
```

Rodando com `php conferir.php`:

```text saída
  ok   perto custa 8 reais
  ok   longe custa 15
  ok   acima de 200 é grátis
```

É só isso. As ferramentas dos próximos artigos fazem o mesmo, com mais conforto.

Agora alguém “arruma” a função e troca `<=` por `<`:

```text saída
 FALHA perto custa 8 reais: esperava 800, veio 1500
  ok   longe custa 15
  ok   acima de 200 é grátis
```

Um sinal. Ninguém veria olhando a tela com um endereço a 10 km.

## As três partes

Todo teste tem a mesma forma:

**Prepare, execute, confira**

```fluxo
Prepare | Um carrinho com duas rosas
Execute | Peça o total
Confira | Deve dar 1100
```

Se o seu precisa de quarenta linhas para preparar, o recado é sobre o **código**: ele depende de coisas demais.

## Os tipos

| Tipo | Confere | Velocidade |
| --- | --- | --- |
| **Unidade** | Uma função ou classe, sozinha | Milhares por segundo |
| **Integração** | A sua classe **com** o banco de verdade | Dezenas por segundo |
| **HTTP** | A página inteira, sem navegador | Alguns por segundo |
| **Navegador** | Uma pessoa clicando | Segundos cada |

Tenha muitos do primeiro e poucos do último. O de navegador é o mais parecido com a vida real, e também o mais lento e o que mais falha sem motivo.

## O que ganha quem testa

- **Mudar sem medo.** É o maior ganho. Sem testes, ninguém mexe no arquivo que funciona, e ele apodrece.
- **Explicação que não mente.** O teste mostra como se usa a classe. Comentário envelhece; teste quebrado grita.
- **Desenho melhor.** Código difícil de testar costuma ser difícil de mudar.

## O que ele não faz

Teste não prova que não há defeitos. Prova que **aqueles casos** funcionam. Se você entendeu errado a regra, o teste vai confirmar o seu engano com muita convicção.

## Por onde começar em um projeto sem testes

- [ ] Escolha a regra que mais custa quando falha: preço, frete, desconto.
- [ ] Escreva três casos: o comum, o do limite e o errado.
- [ ] Achou um defeito? Escreva o teste que o mostra **antes** de corrigir.
- [ ] Ponha para rodar a cada envio.

Não tente cobrir tudo na primeira semana.

> [!nao] Demora mais?
>
> No primeiro dia, sim. A conta vira quando você volta ao código, dali a três meses, e consegue mudar em uma hora o que levaria um dia de receio.

> [!atencao] Lembre assim
>
> Trinta anos de voo, e ainda lê a lista. Não é por não saber.
