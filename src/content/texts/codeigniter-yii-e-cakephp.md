> [!definicao]
>
> **CodeIgniter**, **Yii** e **CakePHP** são frameworks completos, mais antigos que o Laravel e ainda mantidos. Quem conhece um framework **MVC**, que separa modelo, tela e controlador, aprende qualquer um deles em dias.

> [!analogia] Carros de marcas diferentes
>
> Quem dirige um dirige os outros. Volante, pedais e câmbio estão lá. O que muda é **onde fica o farol**, como abre o porta-malas e que peça a oficina do bairro tem. Ninguém volta para a autoescola por causa da alavanca do limpador.

```animacao
carros-de-marcas-diferentes-php
```

## Lado a lado

| | CodeIgniter 4 | Yii 2 | CakePHP 5 |
| --- | --- | --- | --- |
| Primeira versão | 2006 | 2008 | 2005 |
| Jeito | leve, pouca configuração | gera código, cheio de componentes | convenção de nomes para tudo |
| Banco | modelo simples e construtor de consultas | Active Record | tabelas e entidades separadas |
| Terminal | `spark` | `yii` | `bin/cake` |
| Destaque | fácil de instalar em qualquer lugar | Gii, que cria telas de cadastro | *bake*, que cria o esqueleto |

## O mesmo código nos três

Buscar um pedido e mostrar a tela, ou responder que não existe. Os exemplos seguem a documentação e servem para ler e comparar.

**CodeIgniter 4:**

```php
class Pedidos extends BaseController
{
    public function ver(int $id): string
    {
        $pedido = model(PedidoModel::class)->find($id)
            ?? throw PageNotFoundException::forPageNotFound();

        return view('pedidos/ver', ['pedido' => $pedido]);
    }
}
```

**Yii 2:**

```php
class PedidoController extends Controller
{
    public function actionView(int $id): string
    {
        $pedido = Pedido::findOne($id)
            ?? throw new NotFoundHttpException('Pedido não encontrado.');

        return $this->render('view', ['pedido' => $pedido]);
    }
}
```

**CakePHP 5:**

```php
class PedidosController extends AppController
{
    public function view(int $id): void
    {
        $pedido = $this->Pedidos->get($id);   // lança 404 sozinho
        $this->set(compact('pedido'));        // a tela é templates/Pedidos/view.php
    }
}
```

No CakePHP, ninguém disse qual é a tela: ela vem do **nome** da classe e do método. É a mesma ideia de convenção que o Laravel usa em vários lugares.

## Se você herdou um

A primeira pergunta é a versão:

| Encontrou | Situação |
| --- | --- |
| CodeIgniter 3 | linha antiga, só com manutenção mínima; a 4 é **outra base**, e não uma atualização simples |
| CodeIgniter 4 | atual |
| Yii 1.1 | muito antigo; planeje a saída |
| Yii 2 | mantido, e o mais comum nas empresas |
| Yii 3 | reescrito em pacotes separados; mudança grande |
| CakePHP 2 ou 3 | sem suporte; suba por etapas |
| CakePHP 5 | atual, com guia e ferramenta de atualização |

Confira na página de cada projeto as datas de suporte e a versão mínima do PHP antes de planejar.

Depois:

- [ ] Rodar e ter testes que fotografem o comportamento, como em [qualquer sistema antigo](/conceitos/sistema-php-antigo).
- [ ] Atualizar dentro da mesma linha primeiro.
- [ ] Tirar as regras de negócio dos controladores para classes comuns. Elas servem em qualquer framework.
- [ ] Só então decidir: atualizar, trocar aos poucos ou deixar.

“Deixar” é uma resposta válida para um sistema interno, estável e protegido, desde que o **PHP e o framework ainda recebam correções**.

## Escolher um hoje

```ramos
Qual é a situação?
A equipe já domina um deles | continue com ele, na versão atual
Projeto novo, equipe nova | Laravel ou Symfony
Servidor simples e projeto pequeno | CodeIgniter 4 atende bem
Muitas telas de cadastro interno | Yii 2, ou Laravel com Filament
```

O motivo para preferir Laravel ou Symfony em projeto novo é prático: mais pessoas para contratar, mais pacotes e mais respostas prontas. Os outros não são ruins.

## O que se aproveita entre eles

O conhecimento que dura não tem marca: HTTP, SQL, sessão, validação, testes, Composer, PSRs. Quem sabe isso lê um controlador do CakePHP na primeira tarde. Quem só decorou comandos de um framework recomeça a cada emprego.

Muita peça também é a mesma. Monolog, Guzzle, PHPUnit e Doctrine funcionam em todos.

> [!nao] Vaga com nome antigo
>
> Um anúncio que pede “CodeIgniter 3” costuma ser um sistema grande, vivo e com pouca concorrência pela vaga. Pergunte se há plano e tempo para modernizar. A resposta diz muito sobre a empresa.

> [!atencao] O que fica
>
> A mesma ideia com outros nomes. Descubra a versão, proteja com testes, tire a regra de dentro do framework. Projeto novo, em geral, Laravel ou Symfony.
