> [!definicao]
>
> **Tratar um erro** é decidir o que acontece quando algo dá errado: o que a pessoa vê, o que fica registrado e em que estado o sistema para. Um erro **conta segredos** quando mostra a quem está de fora como o sistema é por dentro.

> [!analogia] O garçom e a cozinha
>
> O fogão pegou fogo. O garçom diz: “seu prato vai demorar, posso trazer pão? O número do pedido é 31”. Ele **não** diz: “a chave do gás fica atrás da porta azul, que não tranca”. Na cozinha, o caderno registra tudo, com o mesmo número 31.

```animacao
garcom-e-a-cozinha
```

## O que escapa

Uma tela de erro de desenvolvimento, esquecida ligada no site, entrega:

- caminhos do disco: `/srv/portal/app/models.py`;
- a consulta inteira, com nomes de tabelas;
- versões exatas, prontas para pesquisar falhas;
- às vezes, a **senha do banco**, que estava em uma variável.

Quem ataca provoca erros de propósito para ler isso.

## Dois textos, um código

```py erros.py
import json
import logging
import secrets

logging.basicConfig(filename="portal.log", format="%(message)s", level=logging.INFO, force=True)

class ErroDaPessoa(Exception):
    """Algo que ela pode corrigir. O texto pode aparecer."""

def responde(acao):
    try:
        return 200, acao()
    except ErroDaPessoa as e:
        return 400, {"mensagem": str(e)}
    except Exception as e:
        codigo = secrets.token_hex(4)
        logging.exception(json.dumps({"codigo": codigo, "tipo": type(e).__name__}))
        return 500, {"mensagem": "Algo deu errado do nosso lado.", "codigo": codigo}

def nota_errada():
    raise ErroDaPessoa("A nota vai de 0 a 10.")

def banco_caiu():
    raise ConnectionError("não conectou em db-interno.escola.example:5432, usuário portal_app")

print(*responde(nota_errada))
print(*responde(banco_caiu))
```

O que a pessoa vê:

```text saída
400 {'mensagem': 'A nota vai de 0 a 10.'}
500 {'mensagem': 'Algo deu errado do nosso lado.', 'codigo': 'c14cea43'}
```

E o que ficou no registro interno:

```text saída
{"codigo": "c14cea43", "tipo": "ConnectionError"}
Traceback (most recent call last):
ConnectionError: não conectou em db-interno.escola.example:5432, usuário portal_app
```

A pessoa liga e lê **oito letras**. Você procura e acha o erro exato. Ninguém de fora soube do servidor `db-interno`.

## Para que lado cair?

O serviço que confere permissões não respondeu. E agora?

```py permissao.py
def pode(usuario, acao, servico):
    try:
        return servico(usuario, acao) is True
    except Exception:
        return False  # sem resposta, sem acesso

def fora_do_ar(*_):
    raise TimeoutError

print("respondeu sim :", pode("eva", "exportar", lambda *_: True))
print("respondeu 'ok':", pode("eva", "exportar", lambda *_: "ok"))
print("não respondeu :", pode("eva", "exportar", fora_do_ar))
```

O resultado:

```text saída
respondeu sim : True
respondeu 'ok': False
não respondeu : False
```

Isso se chama ***fail closed***: na falha, **fechado**. O contrário, *fail open*, deixa passar. Repare no `is True`: uma resposta estranha também não abre a porta.

Nem sempre é fechado. Se a catraca trava em um **incêndio**, ela tem de abrir. Decida caso a caso, por escrito, pensando no pior estrago de cada lado.

## Mensagens que contam

| Tela | Conta | Melhor |
| --- | --- | --- |
| “Senha incorreta” | que a conta **existe** | “E-mail ou senha incorretos” |
| “E-mail não cadastrado” | quem **não** é cliente | “Se houver uma conta, enviamos o link” |
| “Você não pode ver o boletim 812” | que o 812 existe | 404, igual a um número que não existe |

O **tempo** também fala. Se a senha só é conferida quando a conta existe, a resposta demora mais nesse caso. Confira uma senha falsa mesmo sem conta, para levar o mesmo tempo.

Há um custo: mensagens vagas atrapalham quem errou o e-mail. Em um cadastro da escola, talvez valha contar. É uma escolha, e precisa ser feita de propósito.

## Não engula

```py
try:
    enviar_backup()
except Exception:
    pass
```

O pior tratamento de todos. O backup falhou, ninguém soube, e se descobre no dia do ransomware. Se não sabe o que fazer com o erro, **registre** e deixe subir.

## Cuidado com o registro

O detalhe vai para dentro, e lá também há limite. Senha, cartão, token e documento [não entram](/conceitos/segredos-fora-dos-logs). Limpe quebras de linha do que veio de fora: um nome com quebra pode fabricar uma linha falsa no registro.

- [ ] Modo de desenvolvimento desligado no ar
- [ ] Página de erro própria, também no Nginx
- [ ] Código do erro na tela e no registro
- [ ] Permissão que falha fechada
- [ ] Alerta quando os erros 500 sobem

> [!nao] Esconder não conserta
>
> Mensagem genérica dificulta o trabalho de quem ataca. A falha continua lá. Corrija a causa.

> [!atencao] Provoque o seu
>
> No ambiente de teste, desligue o banco e abra cinco páginas. O que aparece é o que um estranho veria.
