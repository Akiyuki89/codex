> [!definicao]
>
> O componente **Form** transforma um objeto em uma tela com campos, e o envio de volta em objeto. O **Validator** confere as regras, que são atributos escritos em cima de cada propriedade.

> [!analogia] A ficha do posto de saúde
>
> A ficha impressa tem os campos certos, com o tamanho certo. A atendente recebe, passa os olhos e devolve com um **círculo vermelho** no que falta, sem você ter de escrever tudo de novo. Se estiver boa, ela a digita no sistema. Você nunca escreve direto no sistema.

```animacao
ficha-do-posto-de-saude-php
```

## As regras no objeto

```php src/Dto/NovaEncomenda.php
<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final class NovaEncomenda
{
    #[Assert\NotBlank(message: 'Diga para quem é.')]
    #[Assert\Length(max: 80)]
    public ?string $para = null;

    #[Assert\NotNull(message: 'Escolha o dia da entrega.')]
    #[Assert\GreaterThan('today', message: 'Escolha um dia a partir de amanhã.')]
    public ?\DateTimeImmutable $entrega = null;

    #[Assert\Length(max: 200, maxMessage: 'O recado tem até {{ limit }} letras.')]
    public ?string $recado = null;
}
```

Elas não dependem do formulário. A mesma classe serve para a API, com `#[MapRequestPayload]`, e para um comando.

As propriedades aceitam `null` porque a ficha começa em branco. Quem garante o preenchimento é a validação.

## Os campos

```php src/Form/NovaEncomendaType.php
<?php

namespace App\Form;

use App\Dto\NovaEncomenda;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\DateType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;

final class NovaEncomendaType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('para', TextType::class, ['label' => 'Para quem'])
            ->add('entrega', DateType::class, ['label' => 'Dia da entrega', 'input' => 'datetime_immutable'])
            ->add('recado', TextareaType::class, ['label' => 'Recado', 'required' => false]);
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults(['data_class' => NovaEncomenda::class]);
    }
}
```

## O controlador

```php src/Controller/EncomendaController.php
<?php

namespace App\Controller;

use App\Dto\NovaEncomenda;
use App\Form\NovaEncomendaType;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class EncomendaController extends AbstractController
{
    #[Route('/encomendar', name: 'encomendar', methods: ['GET', 'POST'])]
    public function __invoke(Request $request): Response
    {
        $form = $this->createForm(NovaEncomendaType::class, $nova = new NovaEncomenda());
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            // aqui entra a classe que grava a encomenda
            $this->addFlash('ok', "Flores para {$nova->para} no dia {$nova->entrega->format('d/m')}.");

            return $this->redirectToRoute('encomendar');
        }

        return $this->render('encomendar.html.twig', ['form' => $form]);
    }
}
```

O mesmo método mostra e recebe. `handleRequest` só age se for um envio.

```twig templates/encomendar.html.twig
{% extends 'base.html.twig' %}

{% block body %}
    {% for aviso in app.flashes('ok') %}<p class="ok">{{ aviso }}</p>{% endfor %}

    {{ form_start(form) }}
        {{ form_widget(form) }}
        <button>Encomendar</button>
    {{ form_end(form) }}
{% endblock %}
```

## O teste

```php tests/EncomendarTest.php
<?php

namespace App\Tests;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class EncomendarTest extends WebTestCase
{
    public function test_encomenda_e_volta_com_o_aviso(): void
    {
        $navegador = static::createClient();
        $navegador->request('GET', '/encomendar');

        $navegador->submitForm('Encomendar', [
            'nova_encomenda[para]' => 'Marta',
            'nova_encomenda[entrega]' => '2099-05-09',
        ]);

        self::assertResponseRedirects('/encomendar');
        $navegador->followRedirect();
        self::assertSelectorTextSame('.ok', 'Flores para Marta no dia 09/05.');
    }

    public function test_devolve_com_os_erros(): void
    {
        $navegador = static::createClient();
        $navegador->request('GET', '/encomendar');

        $pagina = $navegador->submitForm('Encomendar', ['nova_encomenda[entrega]' => '2001-01-01']);

        self::assertResponseStatusCodeSame(422);
        self::assertSame(
            ['Diga para quem é.', 'Escolha um dia a partir de amanhã.'],
            $pagina->filter('li')->each(fn ($li): string => $li->text()),
        );
    }

    public function test_recusa_envio_sem_a_ficha_do_csrf(): void
    {
        $navegador = static::createClient();
        $navegador->request('POST', '/encomendar', ['nova_encomenda' => ['para' => 'Marta', 'entrega' => '2099-05-09']]);

        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('li', 'CSRF');
    }
}
```

Rodando com `php tests/EncomendarTest.php`:

```text saída
...                                                                 3 / 3 (100%)

Encomendar (App\Tests\Encomendar)
 ✔ Encomenda e volta com o aviso
 ✔ Devolve com os erros
 ✔ Recusa envio sem a ficha do csrf

OK (3 tests, 9 assertions)
```

O terceiro mostra a proteção contra [CSRF](/conceitos/csrf-em-php), que já vem no formulário.

## DTO ou entidade?

Dá para ligar o formulário direto na entidade do banco. É o que os geradores fazem. O problema: enquanto a pessoa erra, a sua entidade fica **inválida** na memória, e um `flush()` em outro lugar grava aquilo. Além disso, ela precisa aceitar `null` em tudo.

Com um objeto só para a ficha, a entidade nasce completa ou não nasce.

## Regra que precisa do banco

“Este e-mail já existe?” é uma regra com um serviço dentro. `make:validator` cria o atributo e a classe que confere, com o repositório no construtor. Para entidades já há `#[UniqueEntity]`. E, como sempre, o índice único no banco é a garantia final.

## Regras por situação

`groups` escolhe quais regras valem: `#[Assert\NotBlank(groups: ['entrega'])]`. Se você precisa de três grupos, são três fichas diferentes. Faça três classes.

## Mudar a cara

`form_widget(form)` serve para começar. Depois, `form_row(form.para)` campo a campo. E um **tema** muda todos de uma vez: já vêm prontos para Bootstrap e Tailwind.

## O que fica

- [ ] As regras estão no objeto, com mensagens em português.
- [ ] O formulário preenche um DTO.
- [ ] Depois de gravar, redireciona.
- [ ] Há um teste do envio errado.

> [!nao] `form_end` põe coisas que eu não pedi
>
> Ele desenha os campos que faltaram, inclusive o escondido do CSRF. Se tirar o `form_end`, todo envio será recusado.

> [!atencao] Lembre assim
>
> A atendente devolve com círculos vermelhos. E você nunca escreve direto no sistema.
