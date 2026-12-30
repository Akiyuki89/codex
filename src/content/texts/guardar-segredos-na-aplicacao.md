> [!definicao]
>
> Um **segredo** é um valor que dá acesso: senha do banco, chave de API, chave de assinatura. Tirá-lo do repositório é o [primeiro passo](/conceitos/segredos-fora-do-codigo). Este artigo cuida do segundo: a vida dele **dentro** do programa em execução.

> [!analogia] A chave da casa no passeio
>
> Em casa, ela fica no gancho. No passeio, precisa ir com você. No bolso de fora da mochila, cai. Na mão, você mostra a todos ao acenar. Em um cordão, **por dentro** da camisa, está sempre ali e ninguém vê. E você avisou à vizinha: “semana que vem troco a fechadura, por uns dias as duas chaves abrem”.

```animacao
chave-no-cordao
```

## Primeiro: precisa existir?

Na nuvem, uma máquina pode provar quem é sem senha nenhuma, por um papel ligado a ela ([identidade de máquina](/conceitos/contas-de-servico-e-identidade-de-maquinas)). Sem segredo, não há o que vazar nem trocar. Comece por aí.

## Como ele chega

| Caminho | Vantagem | Onde escapa |
| --- | --- | --- |
| no código | nenhuma | Git, para sempre |
| variável de ambiente | simples | listagem de processos, relatórios de erro, programas filhos |
| **arquivo montado** | permissão própria, dá para trocar sem reiniciar | backup da pasta |
| cofre, por API | controle, registro, troca automática | precisa se identificar ao cofre |

Variável de ambiente não é errada. Só vale saber que ela é **herdada** por todo programa que o seu iniciar:

```bash
SENHA_BANCO=exemplo-123 bash -c 'python3 -c "import os; print(os.environ.get(\"SENHA_BANCO\"))"'
```

```text saída
exemplo-123
```

O conversor de imagens que você chama não precisava saber a senha do banco.

## Não deixar que se imprima

A maioria dos vazamentos de segredo em execução é um `print` distraído. Embrulhe o valor em algo que se recusa:

```py segredo.py
from pathlib import Path

class Segredo:
    __slots__ = ("_v",)

    def __init__(self, valor):
        self._v = valor

    def revelar(self):
        return self._v

    def __repr__(self):
        return "Segredo(***)"

    __str__ = __repr__

    def __reduce__(self):
        raise TypeError("segredo não se serializa")

def do_arquivo(caminho):
    p = Path(caminho)
    if p.stat().st_mode & 0o077:
        raise SystemExit(f"{caminho}: outros usuários conseguem ler; use chmod 600")
    return Segredo(p.read_text().strip())
```

```py usa.py
from segredo import do_arquivo

config = {"banco": "db-interno", "senha": do_arquivo("senha_banco")}
print("iniciando com", config)
print("tamanho usado na conexão:", len(config["senha"].revelar()))
```

Na primeira tentativa, o arquivo estava aberto demais:

```text saída
senha_banco: outros usuários conseguem ler; use chmod 600
```

```bash
chmod 600 senha_banco
python3 usa.py
```

```text saída
iniciando com {'banco': 'db-interno', 'senha': Segredo(***)}
tamanho usado na conexão: 11
```

A configuração inteira foi impressa, e a senha não. Para usá-la, é preciso escrever `revelar()`, uma palavra que se acha em uma busca. Muitas linguagens já têm isso pronto: `SecretStr` no Pydantic, `secrecy` no Rust.

## Trocar sem parar

Trocar a chave “de uma vez” derruba quem ainda usa a antiga. O truque é aceitar **duas** por um tempo:

```py assina.py
import hashlib
import hmac

CHAVES = {"2027-01": b"chave-nova-de-exemplo", "2026-07": b"chave-antiga-de-exemplo"}
ATUAL = "2027-01"

def assina(texto):
    return f"{ATUAL}.{hmac.new(CHAVES[ATUAL], texto.encode(), hashlib.sha256).hexdigest()[:16]}"

def confere(texto, selo):
    qual, _, valor = selo.partition(".")
    if qual not in CHAVES:
        return False
    certo = hmac.new(CHAVES[qual], texto.encode(), hashlib.sha256).hexdigest()[:16]
    return hmac.compare_digest(certo, valor)

antigo = "2026-07." + hmac.new(CHAVES["2026-07"], b"boletim-41", hashlib.sha256).hexdigest()[:16]
print("novo   ", confere("boletim-41", assina("boletim-41")))
print("antigo ", confere("boletim-41", antigo))
del CHAVES["2026-07"]
print("antigo, depois de aposentar a chave:", confere("boletim-41", antigo))
```

O resultado:

```text saída
novo    True
antigo  True
antigo, depois de aposentar a chave: False
```

O nome da chave vai junto. Assina-se com a nova, confere-se com as duas. Uma semana depois, a antiga é apagada.

## Regras da casa

- [ ] Cada **ambiente** com o seu; o de teste não abre o de produção
- [ ] Cada **serviço** com o seu; assim se sabe quem usou
- [ ] Permissão mínima para cada um
- [ ] Data de troca marcada, e um ensaio feito
- [ ] Lista de onde cada um é usado

## Vazou

1. **Troque** primeiro. Não apague do Git achando que resolve.
2. Procure uso estranho desde a data do vazamento.
3. Descubra por que apareceu ali e feche o caminho.

> [!nao] Segredo no aplicativo do celular
>
> Tudo o que vai dentro de um aplicativo ou de uma página pode ser lido por quem o instala. Se precisa ser secreto, fica no **servidor**.

> [!atencao] Ensaie a troca hoje
>
> Troque a senha do banco de teste e cronometre. Se levou meio dia e três telefonemas, imagine às 3h da manhã, com vazamento.
