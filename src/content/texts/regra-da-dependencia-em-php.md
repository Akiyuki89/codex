> [!definicao]
>
> A **regra da dependência** diz que o código de dentro nunca menciona o código de fora. **Depender** é citar: um `use`, um `new`, um tipo em um parâmetro. Se o arquivo A cita B, mudar B pode quebrar A.

> [!analogia] O sistema solar
>
> A Terra gira em volta do Sol, e o Sol não sabe que ela existe. Tire Plutão da lista, e o Sol continua igual. Já se o **Sol** mudar, todo mundo sente. As regras da loja são o Sol: tudo gira em volta delas, e elas não olham para fora.

```animacao
sistema-solar-php
```

## Três círculos

Usaremos três pastas em todo este módulo:

```arvore
src/Pedido/
  Dominio/       # as regras: Pedido, Item, Dinheiro
  Aplicacao/     # os casos de uso, e as interfaces de que precisam
  Infra/         # banco, web, fila, e-mail
```

**Quem pode citar quem**

```fluxo
Infra | cita as duas de dentro
Aplicacao | cita só o Dominio
Dominio | não cita ninguém
```

## Conferir com os olhos

Olhe o alto de cada arquivo. Esta é a loja de verdade que montaremos:

```bash saída
== Dominio cita
      1 DateTimeImmutable
== Aplicacao cita
      6 Dominio
== Infra cita
      8 Aplicacao
      7 Dominio
      3 PDO
      2 DateTimeImmutable
      1 Throwable
```

`Dominio` só cita uma classe do próprio PHP, a de datas. `Aplicacao` cita o domínio. `Infra` cita as duas, e o `PDO`. Nenhuma seta para fora.

## E quando o de dentro precisa do de fora?

`FazerPedido` precisa **guardar** no banco. Mas o banco está do lado de fora. Parece um beco sem saída, e a saída é uma interface:

```php
// dentro, em Aplicacao: “preciso de alguém que faça isto”
interface Pedidos
{
    public function guardar(Pedido $pedido): void;
}

// fora, em Infra: “eu faço”
final readonly class PedidosPdo implements Pedidos { /* ... */ }
```

O caso de uso cita `Pedidos`, que mora ao lado dele. `PedidosPdo` cita `Pedidos`, que está mais para dentro. Na hora de **rodar**, a chamada vai de dentro para fora. No **código**, a seta aponta para dentro. É a [inversão de dependência](/conceitos/inversao-de-dependencia-em-php), usada nas fronteiras.

## As fugas mais comuns

Um `use` é fácil de ver. Estas passam despercebidas:

| No caso de uso | O que entrou escondido |
| --- | --- |
| `now()`, `config()`, `auth()` | O framework, sem nenhum `use` |
| `Mail::to(...)`, `DB::` | O framework, por uma facade |
| `extends Model` na entidade | O Eloquent inteiro |
| `function __invoke(Request $r)` | A web |
| `throw new HttpException(404)` | A web, pela porta dos fundos |
| Uma interface com `QueryBuilder` no retorno | O banco, dentro do contrato |

A última engana muita gente. Existe interface, está na pasta certa, e o tipo que ela devolve amarra você ao Doctrine do mesmo jeito.

## Biblioteca no domínio, pode?

A regra não é “nada do Composer”. Pergunte se aquilo é estável e se combina com o vocabulário da loja. `brick/money`, para dinheiro, muita gente aceita. `symfony/http-foundation`, não: pedido de flor não tem cabeçalho HTTP.

## O que fica

- [ ] No `Dominio`, só vejo `use` do próprio domínio e do PHP.
- [ ] As interfaces moram com quem **precisa** delas.
- [ ] Nenhuma função mágica do framework do lado de dentro.
- [ ] Uma ferramenta confere isso por mim.

> [!nao] Atributos do Doctrine na entidade quebram a regra?
>
> Quebram ao pé da letra: há um `use Doctrine\ORM\Mapping`. Na prática, um atributo é uma anotação que ninguém executa sozinha, e muitos times aceitam. Decida uma vez, escreva a decisão e siga.

> [!atencao] Lembre assim
>
> O Sol não sabe o nome dos planetas.
