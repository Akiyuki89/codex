> [!definicao]
>
> O PHP é mantido por voluntários e pela **PHP Foundation**, uma fundação que paga pessoas para trabalhar nele. Toda mudança começa com uma **RFC**, *request for comments*: um texto público que explica a ideia, é discutido e vai a voto.

> [!analogia] A praça do bairro
>
> Mudar a praça segue um rito: alguém traz o desenho, os moradores discutem, e o conselho vota. No mural há **obras aprovadas e ideias pregadas**. Quem conta aos amigos que “vai ter piscina”, porque viu um desenho no mural, passa vergonha no verão.

```animacao
praca-do-bairro-php
```

## Como uma ideia vira PHP

**O caminho de uma RFC**

```fluxo
Rascunho | alguém escreve
Discussão | duas semanas ou mais
Voto | dois terços de sim
Código | entra na próxima versão
Novembro | sai para todos
```

A maior parte das ideias não chega ao fim, e isso é saudável. Quem vota são pessoas que contribuem com o projeto. A lista fica em `wiki.php.net/rfc`, aberta a qualquer um.

## O que já se sabe

Conferido na página de RFCs em 29 de dezembro de 2026. Vai mudar: olhe a fonte.

**Já no código da 8.7**, prevista para novembro de 2027: por enquanto, coisas pequenas, como `grapheme_str_pad()` e `IntlRelativeDateTimeFormatter`. Aprovado e à espera do código: comentários e vírgula final em JSON, como **opção**.

**Já aprovado para o PHP 9**, sem data:

| Hoje | No PHP 9 |
| --- | --- |
| ler uma variável que não existe avisa | vira erro |
| ler uma propriedade que não existe avisa | vira erro |
| `"${nome}"` avisa | deixa de existir; use `"{$nome}"` |
| `function f(string $x = null)` avisa | precisa ser `?string $x = null` |
| criar array em cima de `false` avisa | vira erro |

Repare: **todos já avisam hoje**. Quem zera os avisos está pronto.

**Em discussão**, sem garantia nenhuma: `is` para comparar formatos, gerenciadores de contexto, construtores primários, ganchos para servidores que ficam ligados e peças para concorrência na linguagem.

## Para onde vai

Três direções aparecem com clareza:

- **Tipos mais fortes, sem obrigar.** De 7.0 até aqui, cada versão deixou dizer mais sobre os dados. Genéricos continuam nas ferramentas, como o PHPStan, e não na linguagem.
- **Processos que ficam ligados.** FrankenPHP, Swoole e outros mudaram o modo de servir, e a linguagem começou a discutir isso.
- **Segurança por padrão.** A 8.6 passou a ligar opções seguras de sessão sozinha.

## Os avisos valem ouro

```php nove.php
<?php

set_error_handler(function (int $nivel, string $texto): bool {
    echo "  aviso de hoje, erro amanhã: $texto\n";

    return true;
});

function total(array $pedido): int
{
    return $pedido['itens'] + $frete;       // $frete nunca foi criada
}

$cliente = new stdClass();

$total = total(['itens' => 650]);
echo "total: $total\n";

$nome = $cliente->nome;                     // nome nunca foi preenchido
echo "nome: '$nome'\n";
```

Rodando com `php nove.php`:

```text saída
  aviso de hoje, erro amanhã: Undefined variable $frete
total: 650
  aviso de hoje, erro amanhã: Undefined property: stdClass::$nome
nome: ''
```

O programa seguiu em frente com um total errado. O PHP 9 vai parar ali. Será melhor: hoje o erro está **escondido** no log.

## “O PHP morreu”

Dizem isso há vinte anos. Os sinais que importam para quem escolhe: sai uma versão por ano, com prazo de suporte publicado; os dois grandes frameworks lançam versões novas; o WordPress segue movendo uma parte enorme da web; e há vagas.

Também é verdade que muita gente nova começa por outras linguagens, e que as vagas em PHP variam bastante, de sistemas modernos a museus. **Pergunte a versão** na entrevista.

## Como acompanhar

- [ ] O arquivo `UPGRADING` de cada versão, a fonte mais precisa.
- [ ] A página de RFCs, uma vez por mês.
- [ ] As notas do Laravel ou do Symfony.
- [ ] Testes rodando na próxima versão assim que saem os candidatos, em setembro.
- [ ] A troca feita entre janeiro e março, com as extensões já prontas.

:::nota
Um anúncio em vídeo com “PHP 9 terá X” quase sempre fala de uma RFC em discussão. Procure a página e olhe o estado: *Under Discussion*, *Accepted* ou *Implemented*. Só os dois últimos contam.
:::

> [!nao] Você pode participar
>
> Testar uma versão candidata no seu projeto e relatar um defeito ajuda de verdade. Traduzir a documentação para o português também. E a Foundation aceita doações, inclusive de empresas que ganham a vida com PHP.

> [!atencao] O que fica
>
> Mudança em PHP é pública e lenta, com aviso de anos. Leia a RFC no lugar do boato, zere os avisos e suba uma versão por ano.
