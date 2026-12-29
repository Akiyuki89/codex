## o-que-e-o-php
- PHP roda no servidor, e não no seu navegador.
- Ele monta a página na hora do pedido.
- É gratuito e funciona em qualquer sistema.
- Está por trás do WordPress, do Laravel e do Symfony.
- Serve também para tarefas no terminal.

## php-de-hoje-e-fama-de-ontem
- A fama vem do PHP de vinte anos atrás.
- Hoje há tipos, enums e ferramentas de qualidade.
- O PHP 7 dobrou a velocidade.
- Muito tutorial na internet ainda ensina o jeito velho.
- `mysql_query` na página? Feche a página.

## como-o-php-responde-a-uma-pagina
- O navegador pede; o servidor responde.
- O PHP roda, escreve a página e termina.
- O navegador só recebe HTML.
- Cada pedido começa do zero.
- O que precisa durar vai para o banco ou a sessão.

## versoes-do-php
- Uma versão nova todo novembro.
- Dois anos de correções e mais dois só de segurança.
- Comece com a mais nova.
- Sem suporte, as falhas ficam abertas.
- O terceiro número só conserta.

## instalar-o-php
- Windows: baixe o pacote e ponha no PATH.
- macOS: Homebrew. Linux: o gerenciador do sistema.
- Confira com `php -v`.
- Extensões são peças extras, ligadas à parte.
- Não precisa de Apache nem de MySQL para começar.

## php-com-docker
- A imagem traz o PHP pronto.
- Sua pasta aparece dentro do contêiner.
- `cli` para o terminal, `fpm` para servidores.
- Cada projeto com a sua versão.
- O arquivo de configuração vai para o Git.

## escolher-o-editor-para-php
- PhpStorm vem pronto para PHP.
- VS Code é leve, e você monta com extensões.
- Os dois acham erros enquanto você digita.
- Ligue a formatação ao salvar.
- O bloco de notas funciona, mas não avisa nada.

## servidor-embutido-do-php
- `php -S localhost:8000` e pronto.
- Mudou o arquivo? É só recarregar.
- Cada pedido aparece no terminal.
- Aponte para a pasta `public`.
- Só no seu computador, nunca na internet.

## ola-mundo-em-php
- Todo arquivo começa com `<?php`.
- `echo` escreve; `;` termina a ordem.
- No terminal: `php ola.php`.
- No navegador: `php -S localhost:8000`.
- O mesmo arquivo serve nos dois.

## php-misturado-ao-html
- Fora do `<?php ... ?>`, tudo é copiado como está.
- `<?= ... ?>` escreve um valor.
- `foreach: ... endforeach;` lê melhor na página.
- Calcule antes, mostre depois.
- Dado de fora passa por `htmlspecialchars`.

## modo-interativo-do-php
- `php -a` abre a conversa.
- `php -r` roda uma linha só.
- O PsySH é a versão caprichada.
- O Tinker é o PsySH dentro do Laravel.
- Serve para dúvida, e não para programa.

## comentarios-e-phpdoc
- `//` comenta até o fim da linha.
- Conte o porquê, e não o quê.
- PHPDoc é o recado que o editor também lê.
- O que o tipo já diz, não repita.
- Comentário velho mente.

## ler-um-erro-do-php
- Leia o tipo, a frase, o arquivo e a linha.
- `Parse error`: nada chegou a rodar.
- `Warning`: continuou, mas algo está errado.
- `Fatal error`: parou ali.
- Tela branca: ligue `display_errors`.

## php-ini
- `php --ini` mostra onde ele está.
- Terminal e site podem usar arquivos diferentes.
- Em casa, mostre os erros; na rua, só registre.
- Mudou? Reinicie o servidor.
- `php -d` testa um ajuste sem mexer no arquivo.
