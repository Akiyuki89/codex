> [!definicao]
>
> **Desserializar** é transformar texto ou bytes de volta em objetos. Em formatos como o `pickle` do Python ou a serialização nativa do Java, o conteúdo pode mandar **criar objetos e chamar funções**. Se veio de fora, é código alheio.

> [!analogia] O móvel com o montador dentro
>
> Compraram uma estante. Uma loja entrega as tábuas e um desenho. A outra entrega uma caixa que diz *abra e deixe comigo*, com um montador dentro. É mais cômodo. Só que ninguém sabe o que ele faz na sala enquanto a porta está fechada.

```animacao
movel-com-montador
```

## Reconhecer pelo começo

Esses pacotes viajam em cookies, campos escondidos, filas e caches. O começo costuma entregar o formato:

```py reconhece.py
import base64

COMECO = [(b"\xac\xed\x00\x05", "objeto Java", "ALTO"), (b"\x80\x04", "pickle do Python", "ALTO"),
          (b"\x80\x05", "pickle do Python", "ALTO"), (b"O:", "objeto do PHP", "ALTO"),
          (b"a:", "lista do PHP (unserialize)", "ALTO"), (b"{", "JSON", "baixo")]

for linha in open("achados.txt"):
    tipo, nome, valor = linha.split()
    dados = base64.b64decode(valor)
    formato, risco = next(((n, r) for c, n, r in COMECO if dados.startswith(c)), ("?", "?"))
    print(f"{tipo} {nome:<7} {valor[:12]}...  {formato:<27} {risco}")
```

O resultado:

```text saída
cookie prefs   gASVEwAAAAAA...  pickle do Python            ALTO
campo estado  rO0ABXQAAm9p...  objeto Java                 ALTO
cookie lista   YToxOntzOjQ6...  lista do PHP (unserialize)  ALTO
cookie filtro  eyJ0dXJtYSI6...  JSON                        baixo
campo visto   Tzo4OiJzdGRD...  objeto do PHP               ALTO
```

O programa só **olha** o começo. Não abre nada. Um cookie que começa com `rO0AB` é um objeto Java em Base64, e merece uma conversa hoje.

O “alto” não diz que há ataque. Diz que o servidor está pronto para receber um.

## Achar quem abre

| Linguagem | Procure | Use |
| --- | --- | --- |
| Python | `pickle.load`, `yaml.load`, `shelve`, `joblib.load` | JSON, `yaml.safe_load` |
| Java | `ObjectInputStream`, `XMLDecoder` | JSON com tipos fixos |
| PHP | `unserialize(` | `json_decode` |
| .NET | `BinaryFormatter`, `TypeNameHandling` | `System.Text.Json` |
| Ruby | `Marshal.load`, `YAML.unsafe_load` | JSON, `YAML.safe_load` |

O `BinaryFormatter` foi removido do .NET a partir da versão 9. Modelos de aprendizado de máquina também costumam vir em `pickle`. Prefira o formato `safetensors`.

## O YAML

Parece texto inocente. O leitor completo entende **etiquetas** que criam objetos. Uma etiqueta sem efeito mostra a diferença:

```py yam.py
import yaml

texto = "horario: !!python/tuple [8, 12]"
print("completo:", yaml.unsafe_load(texto))
try:
    print("seguro:  ", yaml.safe_load(texto))
except yaml.YAMLError as e:
    print("seguro:   recusou,", str(e).splitlines()[0])
print("comum:   ", yaml.safe_load("horario: [8, 12]"))
```

O resultado:

```text saída
completo: {'horario': (8, 12)}
seguro:   recusou, could not determine a constructor for the tag 'tag:yaml.org,2002:python/tuple'
comum:    {'horario': [8, 12]}
```

O leitor completo criou um tipo do Python porque o **texto** pediu. Aqui foi uma dupla de números. O seguro só conhece dados simples, e isso cobre todo arquivo de configuração de verdade.

## Trocar sem parar o sistema

Há sessões e filas cheias do formato antigo. A troca vai em passos:

**Do pickle ao JSON**

```fluxo
Gravar os dois formatos por um tempo
Ler o novo; se faltar, ler o antigo assinado
Medir quantos antigos ainda chegam
Quando chegar a zero, apagar o leitor antigo
Regra na esteira contra a volta
```

O passo do meio usa uma **assinatura** (HMAC) feita pelo servidor. O leitor confere **antes** de abrir:

```py ponte.py
import hashlib
import hmac
import json

CHAVE = b"chave-de-estudo-guardada-no-cofre"

def sela(dados):
    corpo = json.dumps(dados, sort_keys=True).encode()
    return hmac.new(CHAVE, corpo, hashlib.sha256).hexdigest() + "." + corpo.decode()

def abre(texto):
    selo, corpo = texto.split(".", 1)
    if not hmac.compare_digest(selo, hmac.new(CHAVE, corpo.encode(), hashlib.sha256).hexdigest()):
        raise ValueError("selo não confere; não abri")
    d = json.loads(corpo)
    if set(d) != {"tema"} or d["tema"] not in ("claro", "escuro"):
        raise ValueError("campos inesperados")
    return d

bom = sela({"tema": "claro"})
print(abre(bom))
for ruim in (bom.replace("claro", "escuro"), sela({"tema": "claro", "papel": "direcao"})):
    try:
        abre(ruim)
    except ValueError as e:
        print("recusado:", e)
```

O resultado:

```text saída
{'tema': 'claro'}
recusado: selo não confere; não abri
recusado: campos inesperados
```

Assinar um `pickle` é uma ponte: se a chave vazar, volta tudo. O destino é um formato **só de dados**, com conferência dos campos.

## Reduzir enquanto isso

- Java: filtro de desserialização (`jdk.serialFilter`) com lista do que pode ser criado.
- Processo que abre esses dados sem rede, com conta própria.
- Bibliotecas atualizadas. O estrago depende das classes que estão **disponíveis** no programa.

## Perceber

- serviço web criando um processo filho;
- erro de classe não encontrada ao ler sessão ou fila;
- cookie bem maior que o normal;
- `rO0AB`, `gASV` ou `O:` em lugares onde deveria haver um código curto.

- [ ] Nenhum formato de objeto cruza a fronteira do sistema.
- [ ] `yaml.load` sem leitor seguro reprovado na esteira.
- [ ] Fila e cache contam como “de fora”, se outro sistema escreve neles.

Os exercícios do lado ofensivo ficam na [Web Security Academy](https://portswigger.net/web-security/deserialization).

> [!nao] Nada perigoso foi aberto
>
> Os exemplos carregam um tema de cor e uma dupla de números. O artigo não mostra como um pacote malicioso é montado.

> [!atencao] Olhe os seus cookies
>
> Abra o navegador, aba de armazenamento, e leia os cookies do portal. Um longo, em Base64, merece dois minutos com o reconhecedor.

## Fontes

- [OWASP: desserialização](https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html)
- [Python: aviso do `pickle`](https://docs.python.org/3/library/pickle.html)
