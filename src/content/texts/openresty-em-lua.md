> [!definicao]
>
> O **Nginx** é um servidor web: recebe as visitas de um site e entrega páginas. O **OpenResty** é o Nginx com o **LuaJIT** dentro. Com ele, o servidor responde, confere e bloqueia usando código Lua.

> [!analogia] O porteiro que pensa
>
> Um porteiro comum segue uma lista fixa: “correspondência, à esquerda”. O outro **decide**: confere o crachá, lembra que você veio há pouco, avisa que o elevador parou. E enquanto liga para um apartamento e espera atenderem, ele já vai atendendo **o próximo da fila**.

```animacao
porteiro-que-pensa-lua
```

## A primeira resposta

Baixe em [openresty.org](https://openresty.org). O arquivo de configuração é o do Nginx, com blocos de Lua dentro:

```nginx nginx.conf
worker_processes 1;
events {}

http {
  server {
    listen 127.0.0.1:8080;

    location = /oi {
      content_by_lua_block {
        local nome = ngx.var.arg_nome or "visitante"
        ngx.say("Oi, ", nome)
      }
    }
  }
}
```

```bash
openresty -p . -c nginx.conf
curl -s 'http://127.0.0.1:8080/oi?nome=Ana'
curl -s 'http://127.0.0.1:8080/oi'
```

```text
Oi, Ana
Oi, visitante
```

O `-p .` diz que a pasta do servidor é esta. O `ngx.say` escreve a resposta. O `ngx.var.arg_nome` lê o `nome` do endereço.

## As fases de uma visita

Toda visita passa por etapas, sempre na mesma ordem. Você escolhe em qual entrar:

**O caminho de uma visita**

```fluxo
rewrite: arruma o endereço
access: pode entrar?
content: monta a resposta
header_filter: ajusta os cabeçalhos
log: anota, depois de responder
```

| Quero | Uso |
| --- | --- |
| Responder eu mesmo | `content_by_lua_block` |
| Barrar quem não pode | `access_by_lua_block` |
| Preparar algo na partida | `init_by_lua_block` |
| Medir ou anotar | `log_by_lua_block` |

A de **acesso** é a mais valiosa: ela protege qualquer sistema que esteja atrás do Nginx, sem mexer nele.

## Barrar e contar

Este servidor pede uma senha no cabeçalho e conta as visitas. O código sai da configuração e vai para um [módulo](/conceitos/modulos-em-lua):

```lua portaria.lua
local cjson = require("cjson")
local M = {}

function M.conferir()
  if ngx.var.http_x_chave ~= "abre-te" then
    ngx.status = 401
    ngx.say("sem crachá")
    return ngx.exit(401)
  end
end

function M.responder()
  local total = ngx.shared.contagem:incr("visitas", 1, 0)
  ngx.header["Content-Type"] = "application/json"
  ngx.say(cjson.encode({ visitas = total }))
end

return M
```

```nginx nginx.conf
worker_processes 1;
events {}

http {
  lua_package_path "$prefix/?.lua;;";
  lua_shared_dict contagem 1m;

  server {
    listen 127.0.0.1:8080;

    location = /painel {
      access_by_lua_block { require("portaria").conferir() }
      content_by_lua_block { require("portaria").responder() }
    }

    location = /espera {
      content_by_lua_block {
        ngx.sleep(1)
        ngx.say("pronto")
      }
    }
  }
}
```

```bash
curl -s -w '%{http_code}\n' http://127.0.0.1:8080/painel
curl -s -H 'X-Chave: abre-te' http://127.0.0.1:8080/painel
curl -s -H 'X-Chave: abre-te' http://127.0.0.1:8080/painel
```

```text
sem crachá
401
{"visitas":1}
{"visitas":2}
```

Sem a chave, a visita parou na fase de acesso. O código de resposta nem rodou.

## Esperar sem travar

O endereço `/espera` demora um segundo. Há **um** processo só. Quanto levam três visitas juntas?

```bash
inicio=$SECONDS
for i in 1 2 3; do curl -s http://127.0.0.1:8080/espera & done
wait
echo "levou $((SECONDS - inicio)) s"
```

```text
pronto
pronto
pronto
levou 1 s
```

Um segundo, e não três. O `ngx.sleep` **devolve a vez**: cada visita roda numa [corrotina](/conceitos/corrotinas-em-lua), e o Nginx atende outra enquanto espera. As bibliotecas `resty.redis` e `resty.mysql`, que vêm junto, fazem o mesmo ao falar com o banco.

## O que é de quem

| Onde guardo | Quem enxerga |
| --- | --- |
| Uma `local` dentro da função | Só esta visita |
| `ngx.ctx.x` | Esta visita, em todas as fases |
| Uma `local` no topo do módulo | Todas as visitas **deste processo** |
| `ngx.shared.nome` | Todos os processos |

Guardar o usuário atual no topo do módulo é um erro grave: a visita seguinte veria o dado da anterior.

> [!sim] Confira antes de recarregar
>
> `openresty -p . -c nginx.conf -t` só testa a configuração. Depois, `-s reload` troca sem derrubar ninguém.

> [!nao] Nada que trave
>
> `os.execute`, `io.popen` e o LuaSocket comum **não** devolvem a vez. Enquanto esperam, o processo inteiro para, com todas as visitas dele. Prefira as bibliotecas de nome `lua-resty-`.

> [!atencao] Só para desenvolver
>
> O módulo carregado fica guardado, e editar o arquivo não muda nada até recarregar. O `lua_code_cache off;` recarrega a cada visita. Use na sua máquina e nunca no ar: além de lento, ele zera as variáveis de módulo a cada visita.
