> [!definicao]
>
> **Ofuscar** é escrever de um jeito difícil de entender, sem mudar o que faz. **Empacotar** é guardar o programa comprimido ou cifrado dentro de outro, que o abre na memória ao rodar. Os dois têm usos honestos, como proteger um jogo, e servem para escapar do antivírus.

> [!analogia] A mala fechada a vácuo
>
> O casaco virou uma placa dura e lisa. Olhando, ninguém diz se é casaco, toalha ou cobertor. Dá para medir: está **apertado demais** para ser só pano dobrado. E há um jeito fácil de saber o que é: esperar a pessoa abrir, porque, para vestir, ela **precisa** abrir.

```animacao
mala-a-vacuo
```

## Medir a bagunça

**Entropia** mede o quanto os bytes são imprevisíveis, de 0 a 8. Texto comum fica perto de 4 ou 5. Um programa, por volta de 6. Algo comprimido ou cifrado chega quase a 8.

```py entropia.py
import math
import sys
from collections import Counter

for nome in sys.argv[1:]:
    dados = open(nome, "rb").read()
    n = len(dados)
    h = -sum(c / n * math.log2(c / n) for c in Counter(dados).values())
    print(f"{nome:<10} {n // 1024:>5} KB  entropia {h:.2f}  {'#' * round(h * 4)}")
```

Aqui está o mesmo programa, `aberto` e depois de passar por um empacotador, `fechado`:

```text saída
leitor.c       1 KB  entropia 5.24  #####################
aberto       771 KB  entropia 6.13  #########################
fechado      325 KB  entropia 7.91  ################################
```

## Reconhecer

O **UPX** é o empacotador mais conhecido, livre e honesto. Ele nem se esconde:

```bash
strings aberto  | grep -c 'Leitor de PDF'
strings fechado | grep -c 'Leitor de PDF'
strings fechado | grep UPX
```

```text saída
1
0
$Info: This file is packed with the UPX executable packer http://upx.s
```

O texto existia e **sumiu**. Mas ficou a marca do empacotador. E ele mesmo desfaz:

```bash
upx -d -o de_volta fechado
strings de_volta | grep 'Leitor de PDF'
```

```text saída
Leitor de PDF Rapido 3.0
```

Invasores alteram a marca de propósito, para o `upx -d` falhar. Ou usam empacotadores próprios. Os sinais continuam:

- entropia alta em quase tudo;
- quase nenhuma importação;
- seções com nomes estranhos ou **vazias no disco e grandes na memória**.

## Desfazer um disfarce simples

Lembra do texto estranho na [análise estática](/conceitos/analise-estatica-strings-hash-e-cabecalhos)? O disfarce mais comum é o **XOR**: cada letra é misturada com um número, a **chave**. Misturar de novo com a **mesma** chave devolve a letra. Com um byte de chave, há só 255 possibilidades. Testamos todas:

```py tenta_xor.py
import re

dados = open("leitor", "rb").read()
procura = re.compile(rb"[a-z0-9.-]{4,}\.(?:invalid|example|com|net|org)(?![a-z])")

for chave in range(1, 256):
    aberto = bytes(b ^ chave for b in dados)
    for achado in procura.findall(aberto):
        print(f"chave 0x{chave:02x}: {achado.decode()}")
```

O resultado:

```text saída
chave 0x5a: pulso.exemplo.invalid
```

O nome escondido apareceu, com a chave. Agora sabemos o que entra no `Host: %s`. O final `.invalid` é reservado: esse endereço nunca existirá.

## Outras camadas comuns

| Disfarce | Como se reconhece |
| --- | --- |
| Base64 | letras, números, `+`, `/`, às vezes `=` no fim |
| Hexadecimal | só `0-9` e `a-f`, em pares |
| XOR | nenhum padrão; textos quase legíveis |
| Texto em pedaços | `"po" + "wer" + ...` |
| Cifra de verdade (AES) | entropia alta; a chave está **em algum lugar** do programa |

O [CyberChef](https://gchq.github.io/CyberChef/), livre, desfaz essas camadas arrastando blocos. Ele roda no seu navegador, sem enviar nada.

## Quando não dá para abrir

Não passe três dias contra um empacotador bom. O programa **precisa** se abrir para rodar. Então:

1. Rode no laboratório e copie a [memória](/conceitos/memoria-com-volatility) dele.
2. Ou pare no momento certo, com um [depurador](/conceitos/usar-um-depurador).
3. Ou esqueça o código e observe o [comportamento](/conceitos/analise-dinamica-arquivos-processos-e-rede). Muitas vezes, basta para defender.

- [ ] Entropia por seção
- [ ] Marca de empacotador conhecido
- [ ] Textos com jeito de Base64 ou XOR
- [ ] O que sobra legível: mesmo pouco, anote
- [ ] Tempo máximo combinado para esta etapa

> [!nao] Entropia alta não é crime
>
> Fotos, vídeos, ZIPs e PDFs também passam de 7,5. Um programa com muitas imagens dentro sobe junto. Meça a seção de **código**.

> [!atencao] O empacotador como pista
>
> Dois casos com o mesmo empacotador raro e a mesma chave provavelmente têm a mesma origem. Anote esses detalhes nos [indicadores](/conceitos/extrair-indicadores).
