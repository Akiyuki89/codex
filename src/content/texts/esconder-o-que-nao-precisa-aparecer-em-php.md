> [!definicao]
>
> **Exposição** é quando algo que deveria ficar dentro do servidor responde a um endereço público. Não há falha no código: o arquivo estava no lugar errado, ou uma tela de ajuda ficou ligada.

> [!analogia] A bolsa no banco do carro
>
> O carro tem alarme e trava. E a bolsa ficou no **banco**, à vista. Ninguém precisou de habilidade: olhou pela janela. A maior parte dos carros abertos na rua não foi escolhida pela marca. Foi pela bolsa. Pôr no porta-malas leva cinco segundos.

```animacao
bolsa-no-banco-do-carro-php
```

## A causa mais comum

O servidor aponta para a pasta do projeto, e não para `public`:

```arvore
loja/  # se a raiz do site for aqui, tudo abaixo tem endereço
  .env  # senha do banco
  .git/  # o código inteiro, com a história
  composer.lock  # as versões exatas
  backup.sql  # as clientes
  public/  # a raiz do site é ESTA
    index.php
```

```nginx
server {
    root /loja/public;

    location / {
        try_files $uri /index.php$is_args$args;
    }

    location ~ /\. {
        deny all;
    }
}
```

O último bloco nega tudo que começa com ponto. É uma rede de segurança; a defesa é a primeira linha.

## O que costuma aparecer

| Achado | O que entrega |
| --- | --- |
| `.env` | Senhas de tudo |
| `.git/` | O código e os segredos que já passaram por ele |
| `info.php` com `phpinfo()` | Versões, caminhos, variáveis de ambiente |
| `backup.sql`, `site.zip` | As clientes |
| `index.php.bak`, `config.php~` | O código, mostrado como **texto** |
| Barra de depuração, Telescope aberto | Consultas, sessões, e-mails |
| Listagem de pasta | O mapa do resto |

A quinta linha engana muita gente. O servidor só executa `.php`. Um `.bak` ele **entrega**.

## Conferir antes de publicar

```php vitrine.php
<?php
declare(strict_types=1);

$pasta = $argv[1] ?? 'public';
$proibidos = ['env', 'sql', 'zip', 'gz', 'bak', 'old', 'log', 'yml', 'yaml', 'lock', 'md', 'ini'];
$achados = [];

$tudo = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($pasta, FilesystemIterator::SKIP_DOTS));

foreach ($tudo as $arquivo) {
    $nome = substr($arquivo->getPathname(), strlen($pasta) + 1);
    $fim = strtolower($arquivo->getExtension());

    $motivo = match (true) {
        str_starts_with($nome, '.well-known/') => null,
        str_contains("/$nome", '/.') => 'começa com ponto',
        str_ends_with($nome, '~') || in_array($fim, $proibidos, true) => 'não é para publicar',
        $fim === 'php' && $nome !== 'index.php' => 'outro PHP além do index',
        default => null,
    };

    if ($motivo !== null) {
        $achados[] = "$nome: $motivo";
    }
}

sort($achados);
echo $achados === [] ? "nada à vista\n" : implode("\n", $achados) . "\n";
exit($achados === [] ? 0 : 1);
```

```text saída
.env: começa com ponto
backup.sql: não é para publicar
index.php.bak: não é para publicar
info.php: outro PHP além do index
```

Arrumado:

```text saída
nada à vista
```

## Conferir de fora

O que importa é o que o site **responde**. Faça a pergunta a ele, de outra máquina, e só ao **seu**:

```bash
for alvo in / /.env /.git/HEAD /info.php /backup.sql; do
  curl -s -o /dev/null -w "%{http_code}  $alvo\n" "https://minha-loja.example$alvo"
done
```

Com a raiz errada e depois com a certa:

```text saída
raiz: a pasta do projeto
200  /
200  /.env
raiz: public
200  /
404  /.env
```

Duzentos no `.env` é uma emergência. Ponha essa conferência depois de cada publicação.

## A etiqueta

O PHP conta a própria versão em um cabeçalho. Com `expose_php = Off`, para:

```text saída
expose_php=On: 1 cabeçalho
expose_php=Off: 0 cabeçalho
```

No Nginx, `server_tokens off`. Isso **não** protege de nada sozinho. Só tira o seu site das listas prontas de “quem usa a versão tal”.

## Já ficou exposto?

- [ ] Tire do ar.
- [ ] Troque **todas** as senhas e chaves que estavam ali. Apagar o arquivo não desfaz a leitura.
- [ ] Procure no registro quem pediu aquele endereço, desde quando.
- [ ] Se havia dados de clientes, é um incidente: a LGPD prevê prazo para avisar.

## O que fica

- [ ] A raiz do site é `public`.
- [ ] `APP_DEBUG=false` na rua, e os painéis exigem login.
- [ ] As cópias do banco vão para outro lugar, fora do servidor web.
- [ ] A conferência de fora roda depois de publicar.

> [!nao] Mas ninguém sabe que o arquivo está lá
>
> Robôs pedem `/.env` e `/.git/HEAD` em todos os endereços da internet, o dia inteiro. Olhe o registro de um site novo: em poucas horas já há dezenas.

> [!atencao] Lembre assim
>
> Alarme, trava, e a bolsa no banco. Ponha no porta-malas.
