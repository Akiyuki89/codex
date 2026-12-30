> [!definicao]
>
> No [path traversal](/conceitos/path-traversal), alguém convence o programa a **ler** fora da pasta. Na **inclusão de arquivos**, o programa **executa** o arquivo escolhido, como se fosse parte dele.

> [!analogia] O jukebox e o microfone
>
> No jukebox, você aperta B7 e toca a música B7. Não dá para apertar algo que não está no painel. Um bar resolveu “modernizar” e pôs um microfone: *diga o que quer ouvir*. Na mesma noite tocou de tudo, inclusive o que não era música. Botão é escolha. Microfone é convite.

```animacao
jukebox-e-microfone
```

## Incluir

O site antigo monta a página assim: o endereço traz `?pagina=contato`, e o programa junta `contato` com `.php` e **inclui**. Parece prático, e deixa o visitante participar da escolha do **código** que roda.

Não há filtro bom para isso. Há um desenho bom:

```py paginas.py
def contato():
    return "Fale com a secretaria"

def calendario():
    return "Aulas começam em 10/02"

PAGINAS = {"contato": contato, "calendario": calendario}      # o painel do jukebox

def abrir(nome):
    pagina = PAGINAS.get(nome)
    return (200, pagina()) if pagina else (404, "Página não encontrada")

for pedido in ("contato", "../segredo", "contato.py", ""):
    print(f"{pedido!r:<14} {abrir(pedido)}")
```

O resultado:

```text saída
'contato'      (200, 'Fale com a secretaria')
'../segredo'   (404, 'Página não encontrada')
'contato.py'   (404, 'Página não encontrada')
''             (404, 'Página não encontrada')
```

O texto que veio de fora **nunca vira caminho**. Ele é comparado com uma lista. O que não está nela não existe.

Vale para tema, idioma, modelo de relatório e módulo. Em PHP, mantenha também `allow_url_include` desligado, que é o padrão.

## A barra que falta

Este defeito mora na configuração. No Nginx, `alias` troca o começo do endereço por uma pasta:

```nginx site.conf
location /fotos/ {
    alias /srv/portal/fotos/;
}
location /avisos {
    alias /srv/portal/avisos/;
}
```

O segundo bloco esqueceu a barra final em `/avisos`. Tudo o que **começa** com essas letras cai ali, e a emenda permite subir um nível: a pasta `/srv/portal` inteira fica ao alcance. Um conferente acha esse formato:

```py confere.py
import re

conf = open("site.conf").read()
for m in re.finditer(r"location\s+(?:\^~\s+)?(/\S*)\s*\{([^}]*)\}", conf):
    lugar, corpo = m[1], m[2]
    a = re.search(r"\balias\s+(\S+);", corpo)
    if a:
        ruim = a[1].endswith("/") and not lugar.endswith("/")
        print(f"{lugar:<9} -> {a[1]:<22} {'FALTA A BARRA em location' if ruim else 'ok'}")
```

O resultado:

```text saída
/fotos/   -> /srv/portal/fotos/     ok
/avisos   -> /srv/portal/avisos/    FALTA A BARRA em location
```

Quando der, prefira `root` a `alias`. Com `root`, não há emenda.

## Fechar por fora

E se a falha existir e ninguém souber? O sistema pode impedir que o serviço **enxergue** o resto. No systemd:

```ini
[Service]
User=portal
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=/srv/portal/enviados
InaccessiblePaths=/etc/portal/segredos
NoNewPrivileges=yes
```

No contêiner, o equivalente é montar **só** a pasta necessária, e somente para leitura. Um serviço de fotos não tem por que ver as configurações do servidor.

A permissão comum também conta. Um teste direto, com um usuário sem poder:

```bash
stat -c '%A %n' srv/fotos/a.txt srv/config.txt
find srv -type f ! -perm /o=r
```

```text saída
-rw-r--r-- srv/fotos/a.txt
-rw------- srv/config.txt
srv/config.txt
```

O segundo comando lista o que os **outros** usuários não leem. A configuração está ali, e deve estar. Se o serviço roda com outra conta, o programa pode errar o caminho o quanto quiser.

## Perceber

- `..` ou `%2e` em endereço. Volume alto é varredura automática, comum. Olhe os que receberam **200**.
- Resposta com tamanho estranho em rota de arquivo.
- Negações de leitura do serviço no registro do sistema: se o systemd recusou, alguém pediu.
- Arquivo novo com extensão executável na pasta de envios.

O segundo e o último combinados são o cenário pior: um [envio](/conceitos/upload-seguro-do-formulario-ao-disco) que depois é **incluído**. Pasta de envios nunca executa.

## Conferência

- [ ] Nenhum `include` ou `require` com valor vindo de fora.
- [ ] Todo `alias` com barra nos dois lados.
- [ ] Serviço sem acesso ao que não usa, provado com um teste.
- [ ] Um pedido com `../` no teste automático, esperando 404.

A [Web Security Academy](https://portswigger.net/web-security/file-path-traversal) tem laboratórios sobre leitura fora da pasta.

> [!nao] Conferente simples
>
> O programa lê blocos sem outros dentro. Não testei o Nginx com a configuração errada. O arquivo do systemd é exemplo.

> [!atencao] Olhe pelo lado de dentro
>
> Entre no contêiner do serviço e liste a raiz. Tudo o que aparecer é o que um erro de caminho alcança. Quase sempre dá para tirar metade.

## Fontes

- [OWASP: path traversal](https://owasp.org/www-community/attacks/Path_Traversal)
- [Nginx: diretiva `alias`](https://nginx.org/en/docs/http/ngx_http_core_module.html#alias)
- [systemd: isolamento de serviços](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html)
