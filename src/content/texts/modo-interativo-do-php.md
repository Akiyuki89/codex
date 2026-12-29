> [!definicao]
>
> No **modo interativo**, você digita uma ordem de PHP, aperta Enter, e ela roda na hora. É uma conversa com a linguagem.

> [!analogia] Provar a tinta no papel
>
> Antes de escrever no cartão do cliente, o Téo risca a caneta em um **papel qualquer**. Está falhando? É azul mesmo? Leva dois segundos, e o papel vai para o lixo. Ninguém guarda aqueles riscos. O modo interativo é esse papel: serve para ter certeza **antes** de escrever onde importa.

```animacao
riscar-no-papel-php
```

## Uma linha só: `php -r`

```bash
php -r 'echo strrev("amor"), "\n";'
```

```text saída
roma
```

`strrev` escreve de trás para a frente. Aqui **não** se usa `<?php`: ele já sabe. No PowerShell do Windows, ponha aspas duplas por fora e simples por dentro.

## A conversa: `php -a`

```bash
php -a
```

O terminal muda, e cada linha começa com `php >`:

```text saída
php > $flores = 12;
php > echo $flores * 5, "\n";
60
php > $flores++;
php > var_dump($flores);
int(13)
php > exit
```

A variável **continua viva** de uma linha para a outra. Para sair, digite `exit`, ou aperte Ctrl + D.

## Descobrir o que é uma coisa

`echo` mostra o valor. `var_dump` mostra também o **tipo**, e é o melhor amigo de quem tem uma dúvida:

```php duvidas.php
<?php
var_dump('10' + 5);
var_dump('10' . 5);
var_dump(0.1 + 0.2 === 0.3);
var_dump(strlen('ação'));
```

Rodando com `php duvidas.php`:

```text saída
int(15)
string(3) "105"
bool(false)
int(6)
```

Quatro perguntas e quatro surpresas:

1. `+` transformou o texto em número e somou
2. `.` transformou o número em texto e **juntou**
3. 0,1 mais 0,2 **não** dá 0,3 exato
4. “ação” tem 4 letras, e o PHP contou 6

Todas têm explicação, cada uma no seu artigo. Por ora, note como foi rápido **perguntar**.

## O caprichado: PsySH

O `php -a` é simples: não completa nomes nem mostra o resultado sozinho. O [PsySH](https://psysh.org/) faz os dois, e ainda guarda o histórico. Baixe um arquivo e use:

```bash
curl -L -o psysh https://psysh.org/psysh
php psysh
```

Quem usa Laravel já tem: é o `php artisan tinker`, com o projeto inteiro carregado.

## Quando criar um arquivo

Passou de cinco linhas, ou precisa repetir? Arquivo. O que você digitou na conversa **some** ao sair.

- [ ] Tirei uma dúvida com `php -r`
- [ ] Usei `var_dump` para ver um tipo

> [!nao] Ajuda sem internet
>
> `php --rf strrev` mostra o que a função recebe e devolve. Para a explicação completa, digite `php.net/strrev` no navegador: o endereço funciona com o nome de qualquer função.

> [!atencao] Testar no sistema de verdade
>
> Abrir a conversa no servidor da loja, com o banco real, e “só ver uma coisa” é como muita história triste começa. Use uma cópia.
