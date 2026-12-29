> [!definicao]
>
> **Laravel** e **Symfony** são os dois frameworks mais usados em PHP. Resolvem os mesmos problemas com temperamentos diferentes: um prefere decidir por você, o outro prefere que você escreva.

> [!analogia] O apartamento mobiliado e o vazio
>
> Um vem com sofá, cama, panelas, e tudo combina. Você se muda hoje. O outro tem ótimo encanamento, paredes retas, e **você** escolhe cada móvel. No primeiro mês, o mobiliado ganha. Em dez anos, com três crianças e um piano, depende de quem mora, e de quanto gosta daquele sofá.

```animacao
mobiliado-e-vazio-php
```

## A mesma coisa nos dois

| | Laravel | Symfony |
| --- | --- | --- |
| Banco | Eloquent: o modelo **se salva** | Doctrine: a entidade não sabe do banco |
| Telas | Blade | Twig |
| Dependências | Descobre na hora | Monta tudo antes, e acusa erro |
| Atalhos | Facades: `Cache::get()` | Pelo construtor |
| Validação | Lista de textos no Form Request | Atributos no objeto |
| Filas | Jobs, com Horizon | Messenger |
| Permissão | Policies | Voters |
| Painel | Filament, Nova | EasyAdmin, Sonata |
| API | Recursos | API Platform |
| Versão grande | Todo ano, dois de segurança | LTS com quatro anos |

## A mesma regra, nos dois estilos

“A flor precisa ter preço, e o nome não se repete.”

```php
// Laravel: no pedido
public function rules(): array
{
    return ['nome' => ['required', 'max:60', Rule::unique('flores')], 'centavos' => ['integer', 'min:1']];
}
```

```php
// Symfony: no objeto
#[UniqueEntity('nome', entityClass: Flor::class)]
final class NovaFlor
{
    #[Assert\NotBlank, Assert\Length(max: 60)]
    public string $nome = '';

    #[Assert\Positive]
    public int $centavos = 0;
}
```

O primeiro é mais curto, e o editor não sabe o que é `'min:1'`. O segundo é mais comprido, e o PHPStan entende tudo.

## Velocidade

Nos dois, a sua consulta ao banco demora mais que o framework inteiro. Com cache de configuração e OPcache, a diferença entre eles não aparece para a Marta. Quem escolhe por *benchmark* de “olá, mundo” mede a coisa errada.

## Decidir

```ramos
Qual deles?
O time já sabe um | Fique com ele
Vagas perto de você | Veja os anúncios e conte
Site novo, prazo curto | Laravel
Regras complicadas, vida longa | Symfony, ou Laravel com arquitetura
Empresa exige versão com anos de suporte | Symfony LTS
```

Se nada decidir, Laravel: há mais material, mais cursos e mais vagas no Brasil.

## Os exageros

**“Laravel não serve para sistema grande.”** Serve, e há muitos. O que não serve é um modelo com quatro mil linhas, e isso se faz em qualquer um.

**“Symfony é complicado.”** Foi, dez anos atrás. Com o autowiring e o Flex, um projeto começa quase vazio.

**“Se eu escolher errado, perco tudo.”** Só se tudo depender dele.

## A saída

O que é do Nino, desconto, prazo e estoque, não precisa saber em que framework está:

```php
final readonly class CalcularFrete
{
    public function __construct(private TabelaDeFrete $tabela) {}

    public function __invoke(Endereco $destino, Peso $peso): Dinheiro { /* ... */ }
}
```

Esta classe funciona nos dois, sem mudar uma vírgula. É do que trata o módulo de arquitetura limpa. Quanto mais do seu código for assim, menos a escolha pesa.

## E os outros

- **Slim** e **Mezzio**: pequenos, para uma API enxuta.
- **CodeIgniter**, **Yii**, **CakePHP**: vivos, com projetos antigos por todo lado.
- **WordPress**: não é framework, e move boa parte da web.
- **PHP puro com componentes**: ótimo para aprender e para serviços pequenos.

## Aprender o segundo

Quem conhece um aprende o outro em poucas semanas. Rota, controlador, contêiner, migração, fila: mudam os nomes. Vale a pena: o Laravel ensina a não complicar, e o Symfony, a deixar claro.

## O que fica

- [ ] Escolhi pelo time e pelo projeto, e não por torcida.
- [ ] Sei dizer uma coisa boa de cada um.
- [ ] As regras do negócio não importam `Illuminate` nem `Symfony`.
- [ ] Não vou trocar de framework no meio sem um motivo escrito.

> [!nao] Posso usar os dois no mesmo sistema?
>
> Em serviços separados, sim. No mesmo projeto, só durante uma migração, com um na frente mandando para o outro o que ainda não foi trocado.

> [!atencao] Lembre assim
>
> Mobiliado ou vazio, os dois têm teto. O que importa é quem vai morar.
