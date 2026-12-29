> [!definicao]
>
> O **Symfony** é duas coisas com o mesmo nome. Primeiro, um conjunto de bibliotecas em PHP, os **componentes**, que qualquer projeto pode usar. Segundo, um framework completo, feito com esses componentes encaixados.

> [!analogia] A fábrica de peças de bicicleta
>
> Uma fábrica faz freios, correntes e selins tão bons que as **outras marcas** compram dela. Um dia, alguém pergunta: “e vocês não vendem a bicicleta?”. Vendem. Vem com as mesmas peças, montada, e um manual que diz como trocar cada uma. Você pode pedalar anos numa bicicleta de outra marca, freando com um freio deles.

```animacao
fabrica-de-pecas-de-bicicleta-php
```

## Você já o usa

O comando `php artisan` do Laravel é feito sobre o **Console** do Symfony. A requisição e a resposta do Laravel também vêm de lá, do *HttpFoundation*. O Composer, o PHPStan e o Drupal usam peças dele.

```php conta.php
<?php

$pacotes = json_decode(file_get_contents($argv[1]), true)['packages'];

$deles = array_filter(array_column($pacotes, 'name'), fn (string $n): bool => str_starts_with($n, 'symfony/') && ! str_contains($n, 'polyfill'));

echo count($deles), " peças do Symfony em um projeto Laravel novo:\n";
echo wordwrap(implode(', ', array_map(fn (string $n): string => substr($n, 8), $deles)), 64), "\n";
```

Rodando com `php conta.php`:

```text saída
20 peças do Symfony em um projeto Laravel novo:
clock, console, css-selector, deprecation-contracts,
error-handler, event-dispatcher, event-dispatcher-contracts,
finder, http-foundation, http-kernel, mailer, mime, process,
routing, service-contracts, string, translation,
translation-contracts, uid, var-dumper
```

Para contar no seu projeto: `php conta.php composer.lock`.

## O jeito dele

O Laravel prefere o atalho: você escreve pouco, e ele deduz. O Symfony prefere o **escrito**: um pouco mais de linhas, e você sabe de onde vem cada coisa.

| No Symfony | |
| --- | --- |
| Dependências | Pelo construtor, sempre |
| Banco | [Doctrine](/conceitos/doctrine-entidades-e-mapeamento), com entidades que são classes comuns |
| Telas | [Twig](/conceitos/twig) |
| Configuração | Arquivos YAML ou PHP, conferidos ao ligar |
| Erro de encaixe | Aparece **antes** de rodar |

O último é uma boa diferença. Ele monta e confere todas as ligações entre as classes de uma vez, e guarda o resultado. Uma dependência que não existe é descoberta na montagem, e não quando a Marta clica.

## O que vem pronto

Rotas, telas, formulários, validação, login e permissões, filas, e-mail, tradução, cache, comandos, agendamento, cliente HTTP e uma barra de depuração excelente, que mostra tudo que cada página fez.

Mas nem tudo vem **instalado**. O projeto mínimo é quase vazio, e você pede o que precisa: `composer require mailer`.

## As versões

O calendário é fixo, e isso ajuda empresas grandes a se planejar:

- Uma versão nova em **maio** e outra em **novembro**.
- A cada dois anos, uma **LTS**, com três anos de correções e quatro de segurança.
- As outras são cuidadas por oito meses.

| Versão | Saiu | PHP | |
| --- | --- | --- | --- |
| 7.4 | Nov. 2025 | 8.2 ou mais | LTS. Segurança até nov. 2029 |
| 8.2 | Nov. 2026 | 8.4.1 ou mais | A atual, até jul. 2027 |
| 8.4 | Nov. 2027 | | A próxima LTS |

Quem quer mexer pouco fica na LTS. Quem quer as novidades acompanha a cada seis meses, em passos **pequenos**: a 8.0 é a 7.4 sem o que estava marcado para sair. Se o seu projeto não usa nada antigo, a troca é tranquila.

## O aviso de coisa velha

Quando algo vai sair, o Symfony avisa antes, por versões inteiras: “isto está obsoleto, use aquilo”. Os avisos aparecem na barra de depuração e nos testes. Zere-os, e a próxima versão grande entra sem susto.

## Para quem

Projetos longos, com equipe que muda e regras complicadas. Bancos, governo, mídia e comércio grande na Europa o usam muito. O comércio eletrônico *Sylius* e o *Shopware* são feitos nele.

No Brasil, há mais vagas para Laravel. Quem sabe um aprende o outro em semanas, porque as ideias são as mesmas.

## O que fica

- [ ] Sei a diferença entre o componente e o framework.
- [ ] Escolhi LTS ou atual com um motivo.
- [ ] Os avisos de obsoleto são lidos.
- [ ] Já fiz algo em PHP puro antes.

> [!nao] Preciso aprender o Symfony para usar o Laravel?
>
> Não. Mas, quando o erro citar `Symfony\Component\...`, você saberá que não é outro programa. É a peça de dentro.

> [!atencao] Lembre assim
>
> A bicicleta é boa. E o freio da sua, provavelmente, veio de lá.
