> [!definicao]
>
> Um teste **de ponta a ponta** (*end-to-end*, E2E) comanda um navegador de verdade: abre a página, clica, digita e lê o que aparece. É o único que confere o PHP, o HTML, o CSS e o JavaScript funcionando juntos.

> [!analogia] O ensaio geral com vestido
>
> Na véspera do casamento, a noiva não confere só o zíper. Ela veste, anda, senta, sobe a escada. Descobre que a barra prende no degrau. Isso leva uma **tarde**. Por isso não se faz toda semana, nem para o par de meias. Faz-se uma vez, com o caminho inteiro.

```animacao
ensaio-geral-com-vestido-php
```

## O que os outros não pegam

O teste de HTTP recebeu a página com 200. O botão “Comprar” está lá, no HTML. Um erro de JavaScript impede o clique. Só um navegador percebe.

## Uma página com JavaScript

```php public/index.php
<?php declare(strict_types=1); ?>
<!doctype html>
<html lang="pt-BR">
<title>Vitrine</title>
<h1>Vitrine</h1>
<button id="pôr" type="button">Pôr no carrinho</button>
<p>No carrinho: <output id="quantos">0</output></p>
<script>
  const quantos = document.querySelector('#quantos');
  document.querySelector('button').addEventListener('click', () => {
    setTimeout(() => { quantos.textContent = Number(quantos.textContent) + 1; }, 300);
  });
</script>
```

O `setTimeout` imita a demora de uma chamada ao servidor.

## Com o Panther

O **Panther** é do Symfony e funciona em qualquer projeto PHP:

```bash
composer require --dev symfony/panther
```

```php tests/VitrineTest.php
<?php
declare(strict_types=1);

namespace Testes;

use Symfony\Component\Panther\PantherTestCase;

final class VitrineTest extends PantherTestCase
{
    public function testPorNoCarrinho(): void
    {
        $navegador = static::createPantherClient();
        $pagina = $navegador->request('GET', '/');

        $this->assertSame('0', $pagina->filter('#quantos')->text());

        $navegador->executeScript("document.querySelector('button').click()");
        $pagina = $navegador->waitForElementToContain('#quantos', '1', 5);

        $this->assertSame('1', $pagina->filter('#quantos')->text());
        $navegador->takeScreenshot('vitrine.png');
    }
}
```

Rodando com `php tests/VitrineTest.php`:

```text saída
.                                                                   1 / 1 (100%)

Vitrine (Testes\Vitrine)
 ✔ Por no carrinho

OK (1 test, 2 assertions)
vitrine.png gravada
```

O Panther ligou o servidor, abriu o Chrome sem janela, clicou e esperou. Em um projeto Symfony, há atalhos como `assertSelectorTextContains('#quantos', '1')`.

## Espere pelo que aparece

O defeito clássico desse tipo de teste é o que falha **às vezes**:

```php
$navegador->executeScript('...click()');
sleep(1);
$this->assertSame('1', $pagina->filter('#quantos')->text());
```

No seu computador, um segundo sobra. No servidor cheio, falta. E, quando sobra, você jogou um segundo fora em cada teste. `waitForElementToContain` segue **assim que** aparece e só desiste no limite.

## As opções

| Ferramenta | Quando |
| --- | --- |
| **Panther** | Symfony, ou PHP sem framework |
| **Dusk** | Laravel; fala direto com o Chrome |
| **Plugin do Pest** | Já uso Pest. Por baixo há o Playwright, e é preciso ter o Node |
| **Playwright** puro | A equipe do JavaScript também escreve testes |

No Pest, segundo a documentação, um teste fica assim:

```php
it('põe no carrinho', function (): void {
    visit('/')
        ->click('Pôr no carrinho')
        ->assertSeeIn('#quantos', '1')
        ->assertNoJavaScriptErrors();
});
```

## Quais testar

Escolha pelo estrago: se isto quebrar, a loja para de vender?

- [ ] Entrar na conta.
- [ ] Comprar, do produto ao “obrigado”.
- [ ] Nada mais, no começo.

Validação de campo, permissão e cálculo ficam nos testes rápidos. Repeti-los aqui custa minutos e não prova nada novo.

## Menos dor

- Escolha elementos por `data-teste="comprar"`, e não pela classe de cor, que muda no próximo desenho.
- Cada teste cria os seus dados.
- Guarde a **foto da tela** na falha. Vale mais que a mensagem.
- Teste que falha às vezes sai da fila até ser consertado. Se todos se acostumam a “rodar de novo”, ninguém mais acredita nele.

> [!nao] Devo começar por aqui?
>
> Em um sistema antigo e sem testes, sim: dois ou três testes desses são a rede mais barata para começar a mexer. Depois crie os rápidos por baixo.

> [!atencao] Lembre assim
>
> Vista, ande e suba a escada. Uma vez, no caminho inteiro. Não para o par de meias.
