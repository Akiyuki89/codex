> [!definicao]
>
> ***Fuzzing*** é testar um programa com uma enorme quantidade de entradas **geradas automaticamente**, muitas delas inválidas, e observar se ele trava, cai ou responde algo impossível. O programa que gera as entradas é o ***fuzzer***.

> [!analogia] O bebê e o controle remoto
>
> Você testou a TV: liga, muda o canal, abaixa o som. Funciona. O bebê pega o controle, aperta **quatro** botões ao mesmo tempo, lambe o sensor e, em dois minutos, a TV está em finlandês, muda e de cabeça para baixo. Ele não sabe o que “não se faz”.

```animacao
bebe-e-o-controle
```

:::nota
Faça fuzzing só no **seu** programa, na sua máquina. Contra o sistema de outra pessoa, é ataque.
:::

## O alvo

Um leitor de um formato simples: cada campo tem um byte com o **tamanho**, e depois o texto. O número `3`, seguido de `Ana`:

```py leitor.py
class FormatoInvalido(ValueError):
    pass

def le(dados):
    """Devolve a lista de campos. Entrada ruim deve dar FormatoInvalido."""
    campos, i = [], 0
    while i < len(dados):
        tamanho = dados[i]
        if tamanho == 0xFF:                 # campo longo: próximo byte diz quantos blocos de 16
            tamanho = dados[i + 1] * 16
            i += 1
        campos.append(dados[i + 1:i + 1 + tamanho].decode("utf-8"))
        i += tamanho + (1 if tamanho else 0)
    return campos
```

Os testes de quem escreveu passam:

```bash
python3 -c 'from leitor import le; print(le(b"\x03Ana\x027B"))'
```

```text saída
['Ana', '7B']
```

Leia de novo e procure os defeitos. Agora, deixe a máquina procurar.

## Um fuzzer

```py fuzz.py
import random
import signal

from leitor import FormatoInvalido, le

random.seed(7)
exemplos = [b"\x03Ana\x027B", b"\x05Duda!", b"\xff\x01" + b"x" * 16]

def estraga(dados):
    d = bytearray(dados)
    for _ in range(random.randint(1, 3)):
        onde = random.randrange(len(d) + 1)
        jeito = random.randrange(3)
        if jeito == 0 and d:
            d[onde % len(d)] = random.choice([0, 1, 127, 128, 255, random.randrange(256)])
        elif jeito == 1:
            d[onde:onde] = bytes([random.randrange(256)])
        elif d:
            del d[onde % len(d)]
    return bytes(d)

def demorou(*_):
    raise TimeoutError("não terminou")

signal.signal(signal.SIGALRM, demorou)
achados = {}
for n in range(1, 20001):
    entrada = estraga(random.choice(exemplos))
    signal.setitimer(signal.ITIMER_REAL, 0.2)
    try:
        le(entrada)
    except FormatoInvalido:
        pass                                 # recusar é o certo
    except Exception as e:
        tipo = type(e).__name__
        if tipo not in achados or len(entrada) < len(achados[tipo][1]):
            achados[tipo] = (n, entrada)
        if tipo == "TimeoutError" and sum(1 for _ in achados) and n > 400:
            break
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)

print(f"{n} entradas")
for tipo, (quando, entrada) in sorted(achados.items()):
    print(f"{tipo:<20} menor caso: {entrada!r}")
```

O resultado:

```text saída
442 entradas
IndexError           menor caso: b'\x03An7\xff'
TimeoutError         menor caso: b'\x00Duda\x7f'
UnicodeDecodeError   menor caso: b'\x05da\xb3!'
```

Três defeitos, em segundos:

- **UnicodeDecodeError**: bytes que não são texto derrubam o leitor. Faltou virar `FormatoInvalido`.
- **IndexError**: o arquivo termina logo depois do `0xFF`. Ele lê além do fim.
- **TimeoutError**: com tamanho **zero**, `i` não anda. O programa gira para sempre. Um arquivo de poucos bytes trava o servidor.

O último é o mais grave, e nenhum teste comum o mostraria. Quem se lembraria de testar um campo vazio?

## Consertar e guardar

```py leitor2.py
class FormatoInvalido(ValueError):
    pass

def le(dados):
    campos, i = [], 0
    while i < len(dados):
        tamanho, i = dados[i], i + 1
        if tamanho == 0xFF:
            if i >= len(dados):
                raise FormatoInvalido("falta o tamanho longo")
            tamanho, i = dados[i] * 16, i + 1
        pedaco = dados[i:i + tamanho]
        if len(pedaco) != tamanho:
            raise FormatoInvalido("arquivo cortado")
        try:
            campos.append(pedaco.decode("utf-8"))
        except UnicodeDecodeError:
            raise FormatoInvalido("texto ilegível") from None
        i += tamanho
    return campos
```

Agora `i` **sempre** anda. O mesmo fuzzer, no conserto:

```text saída
20000 entradas
```

Vinte mil entradas, nenhum susto. Cada caso que quebrou vira um **teste fixo**. O fuzzer acha uma vez; o teste impede a volta.

## Os de verdade

O nosso é cego: estraga ao acaso. Os bons são **guiados por cobertura**: percebem quando uma entrada chegou a uma parte nova do programa e a usam como ponto de partida para as próximas.

| Linguagem | Ferramenta |
| --- | --- |
| C, C++ | AFL++, libFuzzer |
| Rust | cargo-fuzz |
| Go | `go test -fuzz`, que já vem na linguagem |
| Python | Atheris; Hypothesis para testar **propriedades** |
| Java | Jazzer |

Em C, junte sempre com o AddressSanitizer: sem ele, muitos erros de [memória](/conceitos/memoria-segura-por-que-rust-ajuda) passam sem barulho. O **OSS-Fuzz**, do Google, faz isso de graça para projetos livres importantes, sem parar.

## Além de cair

Dá para procurar respostas **erradas**, sem queda nenhuma. Pense em algo que deveria ser sempre verdade:

- gravar e ler de volta dá o mesmo;
- o total nunca é negativo;
- a versão nova e a antiga respondem igual.

## Onde vale a pena

- [ ] Leitores de arquivo: imagem, planilha, PDF
- [ ] O que recebe dados da rede
- [ ] Conversões e contas com dinheiro
- [ ] [Expressões regulares](/conceitos/expressoes-regulares-para-seguranca) aplicadas a texto de fora

Um CRUD simples, com biblioteca conhecida, ganha pouco.

> [!nao] Deixar rodando e esquecer
>
> Fuzzer sem ninguém olhando enche uma pasta de quedas repetidas. Combine: uma hora por noite, e cada caso **novo** abre uma tarefa.

> [!atencao] Bons exemplos valem mais que velocidade
>
> Dê ao fuzzer dez arquivos reais, pequenos e variados. Ele parte de algo que já passa pela primeira porta e chega aos cantos.
