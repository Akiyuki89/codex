> [!definicao]
>
> **Nginx** e **Apache** são servidores web: recebem o pedido do navegador. Se é um arquivo pronto, entregam. Se é uma página do sistema, repassam ao **PHP-FPM**, que executa o código e devolve o resultado.

> [!analogia] A recepção do prédio comercial
>
> Quem quer um folheto pega no balcão, e a recepcionista resolve na hora. Quem quer uma consulta é encaminhado ao **ramal certo**, no andar de cima. A recepção não dá consulta e também não deixa ninguém entrar na sala do arquivo.

```animacao
recepcao-do-predio-php
```

## O caminho do pedido

**De quem é este pedido?**

```fluxo
Navegador | pede um endereço
Nginx | existe um arquivo?
index.php | se não existe
PHP-FPM | executa
```

## Nginx

```nginx site.conf
server {
    listen 127.0.0.1:8080;
    root public;

    location / {
        try_files $uri /index.php?$query_string;
    }

    location = /index.php {
        include /etc/nginx/fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        fastcgi_pass unix:/run/php/loja.sock;
    }

    location ~ \.php$ { return 404; }
    location ~ /\.    { return 404; }
}
```

- **`root public`**: só a pasta `public` fica visível. O resto do projeto está fora do alcance. No servidor, escreva o caminho inteiro, como `/var/www/loja/public`.
- **`try_files`**: tente o arquivo. Não existe? Mande para o `index.php`, com os parâmetros do endereço.
- **`location = /index.php`**: o sinal de igual quer dizer “exatamente este”. É o único arquivo executado.
- **`fastcgi_pass`**: onde o FPM está esperando. Tem de ser igual ao `listen` do *pool*.
- **As duas últimas**: outros `.php` e nomes que começam com ponto recebem 404.

Testando cinco endereços:

```text saída
/                 200  Loja do Nino, caminho /
/catalogo/rosas   200  Loja do Nino, caminho /catalogo/rosas
/css/loja.css     200  h1 { color: green }
/fotos/rosa.php   404  <html>
/.env             404  <html>
```

O CSS nem chegou ao PHP. E olhe o quarto: havia um `rosa.php` na pasta de fotos, e ele **não foi executado**. Se alguém conseguir gravar um arquivo ali, continua sendo só um arquivo.

:::perigo
A receita antiga, `location ~ \.php$` com `fastcgi_pass`, executa **qualquer** `.php` dentro de `public`. Um formulário de envio mal feito mais essa linha entregam o servidor. Execute só o ponto de entrada.
:::

## Apache

```nginx
<VirtualHost *:80>
    ServerName loja.exemplo.com.br
    DocumentRoot "/var/www/loja/public"

    <Directory "/var/www/loja/public">
        Require all granted
        FallbackResource /index.php
    </Directory>

    <Files "index.php">
        SetHandler "proxy:unix:/run/php/loja.sock|fcgi://localhost"
    </Files>

    <FilesMatch "^\.|(?<!^index)\.php$">
        Require all denied
    </FilesMatch>
</VirtualHost>
```

`FallbackResource` faz o papel do `try_files`. O último bloco recusa nomes que começam com ponto e todo `.php` que não seja o `index.php`. É preciso ligar os módulos `proxy` e `proxy_fcgi`. O mesmo teste:

```text saída
/                 200  Loja do Nino, caminho /
/catalogo/rosas   200  Loja do Nino, caminho /catalogo/rosas
/css/loja.css     200  h1 { color: green }
/fotos/rosa.php   403  <!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01/
/.env             403  <!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01/
```

O 403 é “proibido”. Sem aquele bloco, o Apache entregaria o `.env` a quem pedisse.

O **mod_php**, que roda o PHP dentro do próprio Apache, ainda aparece em hospedagens antigas. Funciona, mas todo processo do Apache carrega o PHP, até para entregar uma imagem. Prefira o FPM.

## Qual escolher

| | Nginx | Apache |
| --- | --- | --- |
| Configuração por pasta | não tem | `.htaccess`, comum em hospedagem compartilhada |
| Muitas conexões paradas | gasta pouco | bem, com o modo `event` |
| Onde costuma aparecer | servidores próprios e contêineres | hospedagens e sistemas antigos |

Para o PHP, a diferença de velocidade é pequena: quem gasta tempo é o seu código. Use o que a equipe conhece.

## Quando dá erro

Com o FPM desligado, o Nginx responde assim:

```text saída
502
connect() to unix:/run/php/loja.sock failed (2: No such file or directory)
```

| Resposta | O que houve | Onde olhar |
| --- | --- | --- |
| 502 | não conseguiu falar com o FPM, ou ele caiu no meio | o FPM está ligado? O socket é o mesmo? O Nginx pode abri-lo? |
| 504 | o PHP passou do tempo de espera | consulta lenta, serviço externo |
| 404 em toda página, menos na inicial | falta o `try_files` | configuração do site |
| “File not found.” | `SCRIPT_FILENAME` aponta para o lugar errado | `root` e o caminho |
| 413 | o envio passou do limite | `client_max_body_size` e o `php.ini` |

Antes de recarregar, confira o texto da configuração: `nginx -t` ou `apachectl configtest`.

> [!nao] HTTPS fica no servidor web
>
> O certificado é configurado no Nginx ou no Apache, e o PHP recebe o pedido já aberto. Avise o PHP com `fastcgi_param HTTPS on` se ele achar que a conexão é comum e gerar links com `http://`.

> [!atencao] O que fica
>
> Raiz em `public`, arquivo que não existe vai para o `index.php`, e só ele é executado. 502 é conversa com o FPM; 504 é demora.
