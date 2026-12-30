> [!definicao]
>
> **Serializar** é transformar um objeto do programa em bytes, para guardar ou enviar. **Desserializar** é remontar. É **inseguro** quando o formato permite que os bytes digam **o que criar e chamar**, e eles vieram de fora. É o **CWE-502**.

> [!analogia] O presente que se monta sozinho
>
> Uma caixa traz peças e um folheto, e você monta. Outra traz um robozinho que sai, pega as suas ferramentas e monta por você. As duas prometem uma estante. Na segunda, quem está na sala com o martelo não é você.

```animacao
presente-que-se-monta
```

## Dado ou instrução?

| Formato | Carrega | Vindo de fora |
| --- | --- | --- |
| JSON, CSV, Protocol Buffers | só dados | ok, com conferência |
| YAML com carregador **seguro** | só dados | ok, com conferência |
| `pickle` (Python) | instruções | **não abrir** |
| `ObjectInputStream` (Java) | tipos a criar | **não abrir** |
| `unserialize` (PHP) | tipos a criar | **não abrir** |
| `BinaryFormatter` (.NET) | tipos a criar | removido do .NET 9 |
| YAML com carregador completo | pode criar objetos | **não abrir** |

A Microsoft não consertou o `BinaryFormatter`. Tirou. A documentação do `pickle` avisa em vermelho, logo no começo, que ele não é seguro. Não há como deixá-los seguros sem mudar o que eles são.

## Ver o que há dentro, sem abrir

Python permite **ler** as instruções de um pickle sem executar nada. Aqui, um objeto inocente, que guarda uma data:

```py espia.py
import datetime
import json
import pickle
import pickletools

prova = {"aluno": "ana", "dia": datetime.date(2026, 12, 9)}
bytes_ = pickle.dumps(prova)

print("instruções:", sum(1 for _ in pickletools.genops(bytes_)))
textos = []
for op, arg, _ in pickletools.genops(bytes_):
    if isinstance(arg, str):
        textos.append(arg)
    if op.name == "STACK_GLOBAL":
        print("pede para importar:", ".".join(textos[-2:]))
    if op.name == "REDUCE":
        print("pede para chamar o que importou")

print("o mesmo em JSON:", json.dumps(prova, default=str))
```

O resultado:

```text saída
instruções: 25
pede para importar: datetime.date
pede para chamar o que importou
o mesmo em JSON: {"aluno": "ana", "dia": "2026-12-09"}
```

Até uma simples data vira “importe tal coisa e chame”. O leitor obedece. Se os bytes vierem de outra pessoa, é **ela** quem escolhe o que importar e chamar. O JSON só tem dois textos.

## Trocar de formato

```py ler_prova.py
import json
from datetime import date

CAMPOS = {"aluno", "dia"}

def ler(texto):
    d = json.loads(texto)
    if not isinstance(d, dict) or set(d) != CAMPOS:
        raise ValueError("campos inesperados")
    if not isinstance(d["aluno"], str) or not d["aluno"].isalpha():
        raise ValueError("aluno inválido")
    return {"aluno": d["aluno"], "dia": date.fromisoformat(d["dia"])}

for t in ['{"aluno":"ana","dia":"2026-12-09"}', '{"aluno":"ana","dia":"ontem"}',
          '{"aluno":"ana","dia":"2026-12-09","papel":"admin"}']:
    try:
        print("ok      ", ler(t))
    except ValueError as e:
        print("recusado", e)
```

O resultado:

```text saída
ok       {'aluno': 'ana', 'dia': datetime.date(2026, 12, 9)}
recusado Invalid isoformat string: 'ontem'
recusado campos inesperados
```

Quem cria a data é o **seu** código, depois de conferir. Essa é a diferença inteira.

## Quando não dá para trocar já

Sistemas antigos guardam assim há anos. Em ordem de preferência:

1. **Assine.** Um [HMAC](/conceitos/hmac-provar-quem-escreveu) conferido **antes** de abrir garante que foi o seu sistema que escreveu. Depende de a chave não vazar.
2. **Restrinja os tipos.** Java tem filtros (`ObjectInputFilter`), PHP tem `allowed_classes => false`, Python permite recusar todo import:

```py restrito.py
import datetime
import io
import pickle

class SoDados(pickle.Unpickler):
    def find_class(self, modulo, nome):
        raise pickle.UnpicklingError(f"recusado: {modulo}.{nome}")

for obj in ({"aluno": "ana", "notas": [8, 9]}, {"dia": datetime.date(2026, 12, 9)}):
    try:
        print("ok      ", SoDados(io.BytesIO(pickle.dumps(obj))).load())
    except pickle.UnpicklingError as e:
        print(e)
```

O resultado:

```text saída
ok       {'aluno': 'ana', 'notas': [8, 9]}
recusado: datetime.date
```

3. **Isole.** Quem abre roda em processo separado, sem rede e sem segredos.

Use isso como ponte, com data para acabar.

## Onde ele se esconde

- cookie ou campo oculto com um bloco longo em Base64;
- cache e filas compartilhados com outros sistemas;
- arquivos de **modelo de IA** em formato pickle, sendo melhor o `safetensors`;
- sessão guardada em arquivo.

Blocos começando com `rO0` (Java) ou `gASV` (pickle) em Base64 entregam o formato.

## Reconhecer

- erros de classe não encontrada ou de tipo inesperado no registro;
- o serviço abrindo [processos que nunca abriu](/conceitos/detectar-comandos-estranhos);
- pedidos com blocos em Base64 em campos curtos.

- [ ] Busca no código por `pickle.load`, `unserialize`, `readObject`, `yaml.load`.
- [ ] Para cada um: de onde vêm os bytes?
- [ ] JSON com lista de campos em tudo que é novo.
- [ ] Bibliotecas em dia, porque os caminhos usados costumam passar por elas.

> [!nao] Nada malicioso
>
> Os pickles daqui guardam um nome, notas e uma data. Não mostro como se monta um que cause dano. A PortSwigger tem laboratórios com alvos preparados.

> [!atencao] Uma linha de revisão
>
> Ponha no checklist: “estes bytes vieram de fora **e** o formato cria objetos?” Dois sins, e a mudança não entra.

## Fontes

- [OWASP: desserialização](https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html)
- [Python: aviso do módulo pickle](https://docs.python.org/3/library/pickle.html)
- [Microsoft: por que o BinaryFormatter é perigoso](https://learn.microsoft.com/en-us/dotnet/standard/serialization/binaryformatter-security-guide)
