> [!definicao]
>
> **Path traversal** é usar um nome de arquivo que **sai** da pasta permitida. Em quase todo sistema, `..` quer dizer “uma pasta acima”. Se o programa junta o nome recebido sem conferir, a pessoa passeia pelo disco. É o **CWE-22**.

> [!analogia] A visita guiada e o “volta duas portas”
>
> A visita pode entrar em qualquer sala do corredor azul. Alguém pede ao guia: “a sala que fica voltando duas portas e virando à esquerda”. Ele obedece passo a passo, e só percebe que saiu do corredor quando já está na cozinha.

```animacao
volta-duas-portas
```

## Montar o caso

```text pastas
boletins-antigos/lista.txt
boletins/ana.txt
boletins/atalho.txt  → atalho para ../config.txt
config.txt
```

O portal entrega arquivos de `boletins/`. Nada mais deveria sair.

## Três tentativas de conserto

```py entrega.py
from pathlib import Path

BASE = Path("boletins").resolve()

def ingenuo(nome):
    return (BASE / nome).exists()

def compara_texto(nome):
    alvo = (BASE / nome).resolve()
    return str(alvo).startswith(str(BASE)) and alvo.is_file()

def certo(nome):
    alvo = (BASE / nome).resolve()
    return alvo.is_relative_to(BASE) and alvo.is_file()

print(f"{'pedido':<32}{'ingênuo':<10}{'texto':<10}certo")
for nome in ["ana.txt", "../config.txt", "../boletins-antigos/lista.txt", "atalho.txt", str(Path("config.txt").resolve())]:
    r = ["entrega" if f(nome) else "nega" for f in (ingenuo, compara_texto, certo)]
    print(f"{nome if len(nome) < 32 else '(caminho completo)':<32}{r[0]:<10}{r[1]:<10}{r[2]}")
```

O resultado:

```text saída
pedido                          ingênuo   texto     certo
ana.txt                         entrega   entrega   entrega
../config.txt                   entrega   nega      nega
../boletins-antigos/lista.txt   entrega   entrega   nega
atalho.txt                      entrega   nega      nega
(caminho completo)              entrega   nega      nega
```

O meio da tabela é a parte instrutiva. A segunda versão parece correta e entrega `boletins-antigos`, porque o **texto** `…/boletins-antigos` começa com `…/boletins`. A terceira compara **pastas**, não letras.

E `resolve()` segue o atalho antes de comparar. Sem isso, `atalho.txt` sairia da pasta.

Note também a última linha. Em Python, juntar uma pasta com um caminho completo **descarta a pasta**. Outras linguagens têm surpresas parecidas.

## Remover os pontinhos não resolve

Apagar `../` do texto parece fácil. Só que o mesmo caminho se escreve de várias formas, com barra invertida ou codificado, e apagar pode **criar** o que se queria tirar. Quem confere depois de resolver não precisa conhecer as formas.

## A melhor saída

Não usar o nome da pessoa:

| Em vez de | Faça |
| --- | --- |
| `?arquivo=ana.txt` | `?boletim=101`, e o servidor sabe o caminho |
| guardar com o nome original | guardar com nome gerado, e o original em uma coluna |
| escolher tema por nome de pasta | lista fixa de temas |

O número ainda exige [conferir de quem é](/conceitos/quebra-de-controle-de-acesso-e-idor).

## O primo dentro do ZIP

Um arquivo compactado traz os próprios caminhos. Se alguém extrai sem olhar, um nome com `..` grava **fora** da pasta. O apelido é *zip slip*, e aqui o estrago é escrever. Ferramentas recentes ajudam. Em Python, use `tarfile` com `filter="data"`, que é o padrão desde a versão 3.14.

## Segunda barreira

- [ ] A conta do serviço só lê a pasta de que precisa.
- [ ] Segredos fora do alcance dela.
- [ ] Contêiner ou `ProtectSystem=strict` no systemd.
- [ ] O servidor web nega arquivos que começam com ponto.

## Reconhecer

```text acesso.log
10.20.1.8 GET /baixar?arquivo=ana.txt 200 9
10.20.7.90 GET /baixar?arquivo=..%2Fconfig.txt 404 0
10.20.7.90 GET /baixar?arquivo=%2e%2e%2fconfig.txt 200 15
```

```py acha.py
from urllib.parse import unquote

for linha in open("acesso.log"):
    ip, _, alvo, codigo, bytes_ = linha.split()
    if ".." in unquote(unquote(alvo)):
        print("ENTREGOU" if codigo == "200" else "negado  ", ip, unquote(alvo), f"{bytes_} bytes")
```

O resultado:

```text saída
negado   10.20.7.90 /baixar?arquivo=../config.txt 0 bytes
ENTREGOU 10.20.7.90 /baixar?arquivo=../config.txt 15 bytes
```

Decodifique **antes** de procurar. E separe o que foi negado do que respondeu 200. O primeiro é tentativa. O segundo é incidente.

- [ ] Resolver, comparar como pasta, e só então abrir.
- [ ] Teste automático com `..`, caminho completo e atalho.
- [ ] Extração de compactados com limite de caminho e de tamanho.

> [!nao] Tudo em pasta de teste
>
> Os arquivos e registros foram criados para o exemplo, e o “segredo” é uma frase. Pratique o teste nos laboratórios da PortSwigger.

> [!atencao] Procure o `join`
>
> Busque no código onde uma pasta fixa se junta a uma variável. Pergunte de onde ela vem. São poucas linhas, e quase sempre uma delas surpreende.

## Fontes

- [CWE-22](https://cwe.mitre.org/data/definitions/22.html)
- [OWASP: path traversal](https://owasp.org/www-community/attacks/Path_Traversal)
- [Python: filtros de extração do tarfile](https://docs.python.org/3/library/tarfile.html#extraction-filters)
