> [!definicao]
>
> As perguntas que mais aparecem em **entrevistas de PHP**, por nível, com uma resposta curta e o link para entender de verdade.

> [!analogia] A prova de direção na rua
>
> O candidato que decorou o percurso trava quando a rua está em obras. Quem **aprendeu a dirigir** desvia, explica e segue. O examinador não quer ouvir a definição de embreagem. Quer ver você sair na ladeira, e saber o que faria se o carro voltasse.

```animacao
prova-na-rua-php
```

## Para começar

| Pergunta | Resposta curta |
| --- | --- |
| `==` ou `===`? | `===` compara valor **e tipo**. O `==` converte antes, e surpreende |
| `include` ou `require`? | sem o arquivo, `include` avisa e segue; `require` para. O `_once` não repete |
| Aspas simples ou duplas? | as duplas trocam `$x` pelo valor |
| `isset` ou `empty`? | `isset`: existe e não é `null`. `empty`: é falso, ou não existe |
| O que é `null ?? 'x'`? | usa o segundo se o primeiro não existe ou é `null`, sem aviso |
| GET ou POST? | GET lê e pode ser repetido. POST muda algo |
| Sessão ou cookie? | cookie fica no navegador. Sessão fica no servidor, e o cookie leva só a senha do armário |
| O que faz o Composer? | baixa bibliotecas, trava versões e carrega classes |

Este trecho vale por três perguntas:

```php prova1.php
<?php

var_dump('10' == '1e1', 100 == '1e2', null == false, [] == false, '0' == false, 'abc' == 0);

$a = [1, 2];
$b = $a;                    // cópia
$b[] = 3;
$c = &$a;                   // o mesmo
$c[] = 4;
echo count($a), ' ', count($b), "\n";

$x = new ArrayObject();
$y = $x;                    // o mesmo objeto
$y->append(1);
echo count($x), "\n";
```

Rodando com `php prova1.php`:

```text saída
bool(true)
bool(true)
bool(true)
bool(true)
bool(true)
bool(false)
3 3
1
```

Array é copiado. Objeto, não: as duas variáveis apontam para ele. E o último `false` mudou no PHP 8: no 7, `'abc' == 0` era verdadeiro.

## Intermediário

| Pergunta | Resposta curta |
| --- | --- |
| Interface, classe abstrata ou *trait*? | contrato; contrato com parte pronta; código colado em várias |
| `self` ou `static`? | a classe onde foi escrito; a classe que chamou |
| O que é PSR-4? | o caminho do arquivo segue o namespace |
| `composer install` ou `update`? | obedecer ao lock, ou mudar o lock |
| O que é N+1? | uma consulta para a lista e mais uma por item. Resolve-se trazendo junto |
| O que é injeção de dependência? | a classe recebe do que precisa, em vez de criar |
| Como guardar senha? | `password_hash` e `password_verify`. Nunca `md5` |
| O que é um gerador? | função com `yield`, que entrega um item por vez e gasta pouca memória |
| `Exception` ou `Error`? | problema previsto; defeito no código. Os dois são `Throwable` |
| Para que serve `readonly`? | recebe valor uma vez. O objeto guardado dentro ainda pode mudar |

As três de segurança, em uma frase cada:

- **[Injeção de SQL](/conceitos/injecao-de-sql-em-php)**: dado vira comando no banco. Consulta preparada.
- **[XSS](/conceitos/xss-e-csp-em-php)**: dado vira código na página. `htmlspecialchars` na saída.
- **[CSRF](/conceitos/csrf-em-php)**: outro site usa a sessão da pessoa. Token no formulário e `SameSite`.

O código que costumam pedir para consertar:

```php
// o que está errado aqui?
$r = $banco->query("SELECT * FROM clientes WHERE email = '" . $_POST['email'] . "'");
$c = $r->fetch();
if (md5($_POST['senha']) == $c['senha']) {
    $_SESSION['id'] = $c['id'];
}
```

Conte em voz alta: valor colado no SQL; `md5` para senha; `==` entre textos que podem parecer números; cliente que não existe; sessão sem `session_regenerate_id`; nenhum limite de tentativas. **Dizer a ordem de gravidade** impressiona mais do que achar o sexto.

## Avançado

| Pergunta | Resposta curta |
| --- | --- |
| O que acontece entre o pedido e a resposta? | Nginx, FastCGI, um trabalhador do FPM, OPcache, seu código, e tudo é apagado |
| Quantos trabalhadores no FPM? | memória livre dividida pelo tamanho de um, e depois medir |
| O que o OPcache guarda? | o código já traduzido, na memória. O JIT ajuda em conta pesada, e quase nada em página |
| Copy-on-write? | a cópia do array só acontece quando alguém escreve |
| O que muda em um processo que fica ligado? | o estado de um pedido pode vazar para o próximo |
| Fibers são threads? | não. São funções que param e voltam, uma por vez |
| Como não cobrar duas vezes? | chave de idempotência com índice único no banco |
| Como trocar o banco sem parar? | expandir, copiar, trocar a leitura, encolher |

## Arquitetura

Aqui não há resposta única. O que se avalia é o **raciocínio**:

- **“Quando você não usaria arquitetura limpa?”** Cadastro simples, prazo curto, sem regra. Mostra que você não segue moda.
- **“Monólito ou microsserviços?”** Pergunte o tamanho da equipe antes de responder.
- **“Repositório em cima do Eloquent?”** Diga o ganho, trocar em teste e isolar a regra, e o custo, mais código e perda dos recursos.
- **“Como mexeria em um sistema de PHP 5?”** Testes por fora primeiro, depois um pedaço por vez.

## O teste em código

Um clássico: contar as palavras mais usadas.

```php prova2.php
<?php

declare(strict_types=1);

/** @return array<string, int> */
function maisUsadas(string $texto, int $quantas): array
{
    preg_match_all('~\p{L}+~u', mb_strtolower($texto), $achadas);
    $contagem = array_count_values($achadas[0]);

    uksort($contagem, fn (string $a, string $b) => [$contagem[$b], $a] <=> [$contagem[$a], $b]);

    return array_slice($contagem, 0, $quantas, preserve_keys: true);
}

print_r(maisUsadas('Rosa, lírio e rosa. Lírio! E a rosa?', 3));
```

Rodando com `php prova2.php`:

```text saída
Array
(
    [rosa] => 3
    [e] => 2
    [lírio] => 2
)
```

Antes de escrever, pergunte: acento conta? Maiúscula é diferente? E no empate? **As perguntas são parte da prova.** Depois, diga o que faria com um arquivo de 10 GB: ler por linha, com um gerador.

## Como responder

1. Uma frase direta.
2. Um exemplo do que você já fez.
3. Quando essa resposta **não** vale.

- [ ] Leia a vaga: Laravel, Symfony ou PHP puro mudam a conversa.
- [ ] Tenha um projeto pequeno e público, com testes.
- [ ] Ensaie em voz alta. Entender e explicar são coisas diferentes.
- [ ] Prepare perguntas suas: que versão do PHP? Como publicam? Há testes?

> [!nao] Se não souber
>
> “Nunca usei. Pelo nome, imagino que seja isto, e eu confirmaria na documentação” é melhor do que inventar. Quem entrevista percebe a invenção, e lembra dela.

> [!atencao] O que fica
>
> Resposta curta, exemplo, limite. Segurança na ponta da língua, código simples com perguntas antes, e honestidade no que não sabe.
