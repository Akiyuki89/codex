> [!definicao]
>
> Toda separação tem preço: classes a mais, dados copiados de um formato para outro, mais lugares para abrir. A arquitetura limpa **compensa** quando as regras são muitas, mudam bastante e vivem por anos. Fora disso, ela atrapalha.

> [!analogia] O fraque no churrasco
>
> O fraque é uma roupa ótima. Bem cortado, dura a vida toda, e no casamento é o que se espera. No churrasco de domingo, ele esquenta, suja e faz o dono parecer deslocado. Não há nada de errado com a roupa. A **ocasião** é que é outra.

```animacao
fraque-no-churrasco-php
```

## A conta

Vamos medir. O cadastro de bairros do Nino: nome e taxa. Sem regra nenhuma. No Laravel, com o que já vem:

```php
class BairroController extends Controller
{
    public function store(Request $request)
    {
        Bairro::create($request->validate(['nome' => 'required|max:60', 'centavos' => 'required|integer|min:0']));

        return redirect('/bairros');
    }
}
```

Com todas as camadas, o mesmo cadastro pede isto:

```bash saída
src/Bairro/Aplicacao/Bairros.php
src/Bairro/Aplicacao/CriarBairro.php
src/Bairro/Aplicacao/NovoBairro.php
src/Bairro/Dominio/Bairro.php
src/Bairro/Dominio/BairroRecusado.php
src/Bairro/Dominio/NomeDoBairro.php
src/Bairro/Dominio/Taxa.php
src/Bairro/Infra/Banco/BairroModel.php
src/Bairro/Infra/Banco/BairrosEloquent.php
src/Bairro/Infra/Banco/MapaDeBairro.php
src/Bairro/Infra/Web/BairroController.php
src/Bairro/Infra/Web/BairroResource.php
src/Bairro/Infra/Web/CriarBairroRequest.php

13 arquivos
```

Treze arquivos para gravar duas colunas. Quando o Nino pedir “um campo de observação”, você abrirá oito deles. E não há regra nenhuma ali dentro sendo protegida.

## Não compensa quando

- É um **cadastro**: criar, listar, editar, apagar.
- É um **protótipo**, para descobrir se alguém quer aquilo.
- Vai durar **pouco**: a página de uma campanha.
- As regras são de **outro sistema**, e o seu só mostra.
- O time ainda está **aprendendo** o framework.

## Compensa quando

- As condições se cruzam: prazo, estoque, tipo de cliente, dívida.
- A mesma regra é usada por web, API, fila e terminal.
- Um erro custa dinheiro, e você quer centenas de testes.
- O sistema vai viver mais que a versão atual do framework.
- Pessoas diferentes mexem na regra e na tela.

## Uma parte só

Esta é a saída que quase todo projeto real adota:

```arvore
app/
  Http/Controllers/BairroController.php   # cadastro: direto
  Http/Controllers/ClienteController.php  # cadastro: direto
  Models/
src/
  Pedido/                                 # aqui há regras: camadas
    Dominio/
    Aplicacao/
    Infra/
```

Pedidos tem regra de sobra, e ganha as camadas. Bairros é uma tabela com tela. Os dois convivem no mesmo projeto, e ninguém precisa pedir desculpa.

## Os sinais

Passe a separar quando **duas** destas frases forem verdade:

1. “Para testar este `if`, preciso criar cinco registros no banco.”
2. “Mudei a regra aqui e esqueci de mudar na API.”
3. “Tenho medo de mexer neste modelo.”
4. “Ninguém sabe dizer qual é a regra. Leia o código e descubra.”

## Desconfie do argumento da troca

“E se um dia trocarmos o MySQL?” Pense em quantas vezes você já viu isso acontecer. Se a única razão para as interfaces é essa, provavelmente é a prancha de neve na mala. Testar rápido e achar a regra são razões melhores, porque valem hoje.

## O que fica

- [ ] Contei os arquivos antes de decidir.
- [ ] Os cadastros seguem o jeito do framework.
- [ ] As camadas estão só onde há regras.
- [ ] A decisão e o motivo estão escritos.

> [!nao] Começar simples não gera retrabalho?
>
> Gera algum. Mas separar depois, com testes e já conhecendo as regras, custa menos do que adivinhar as fronteiras no primeiro dia e errar. Fronteira errada é pior do que nenhuma.

> [!atencao] Lembre assim
>
> Fraque no casamento. No churrasco, camiseta.
