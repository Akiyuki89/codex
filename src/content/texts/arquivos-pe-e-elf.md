> [!definicao]
>
> **PE** (*Portable Executable*) é o formato dos programas do Windows: `.exe`, `.dll`, `.sys`. **ELF** (*Executable and Linkable Format*) é o do Linux. Os dois respondem à mesma pergunta do sistema: “como ponho este programa na memória, e por onde começo?”.

> [!analogia] A planta do apartamento
>
> Na planta, cada cômodo tem nome e função: cozinha tem água, quarto não tem fogão. Um apartamento com fogão no **armário** não é proibido, e você quer saber por quê. A planta mostra isso antes de abrir a porta. Se ela só tem um cômodo gigante sem nome, alguém não quer que você entenda a casa.

```animacao
planta-do-apartamento
```

## As seções

| Seção | Guarda | Permissão normal |
| --- | --- | --- |
| `.text` | as instruções | ler e **executar** |
| `.rodata`, `.rdata` | textos fixos | só ler |
| `.data` | valores que mudam | ler e escrever |
| `.bss` | espaço para usar depois | ler e escrever |
| `.rsrc` (PE) | ícones, telas, versão | só ler |

A regra de ouro: o que se **escreve** não se **executa**. Uma parte com as duas permissões permite que o programa fabrique código em cima da hora.

## Ler um ELF

```bash
readelf -h leitor
```

```text saída
  Magic:   7f 45 4c 46 02 01 01 00 00 00 00 00 00 00 00 00 
  Class:                             ELF64
  Type:                              DYN (Position-Independent Executable file)
  Machine:                           Advanced Micro Devices X86-64
  Entry point address:               0x11e0
```

`7f 45 4c 46` é a marca: `45 4c 46` são as letras **E L F**. O *entry point* é o endereço da primeira instrução.

As seções principais, com tamanho e permissão:

```bash
readelf -SW leitor
```

```text saída
.text      716 bytes  ler, executar
.rodata    229 bytes  só ler
.data       16 bytes  ler, escrever
.bss         8 bytes  ler, escrever
```

Tudo como deveria. As proteções ligadas também aparecem. Veja [noções de Assembly](/conceitos/nocoes-de-assembly).

## Ler um PE

Dá para ler um programa de Windows no Linux, sem executar. Usamos um `.exe` legítimo, que vem com uma biblioteca do Python, e o módulo `pefile`:

```py le_pe.py
import sys
from datetime import datetime, timezone

import pefile

pe = pefile.PE(sys.argv[1])
quando = datetime.fromtimestamp(pe.FILE_HEADER.TimeDateStamp, timezone.utc)
print(f"marca: {pe.DOS_HEADER.e_magic.to_bytes(2, 'little').decode()}   compilado em: {quando:%d/%m/%Y}")

for s in pe.sections:
    c = s.Characteristics
    pode = "".join(l for l, bit in (("r", 0x40000000), ("w", 0x80000000), ("x", 0x20000000)) if c & bit)
    aviso = "  <- escreve E executa" if "w" in pode and "x" in pode else ""
    print(f"{s.Name.rstrip(bytes(1)).decode():<8} {s.SizeOfRawData:>7} bytes  {pode:<4} entropia {s.get_entropy():.1f}{aviso}")

for dll in pe.DIRECTORY_ENTRY_IMPORT:
    nomes = [f.name.decode() for f in dll.imports if f.name]
    print(f"{dll.dll.decode()}: {len(nomes)} funções, como {', '.join(nomes[:3])}")
```

O resultado:

```text saída
marca: MZ   compilado em: 06/08/2022
.text      61440 bytes  rx   entropia 6.4
.rdata     14848 bytes  r    entropia 4.8
.data       5120 bytes  rw   entropia 2.0
.pdata      3072 bytes  r    entropia 4.6
.rsrc      21504 bytes  r    entropia 5.5
.reloc      1024 bytes  r    entropia 2.5
KERNEL32.dll: 83 funções, como ExitProcess, GetCommandLineW, SearchPathW
SHLWAPI.dll: 3 funções, como StrStrIW, PathRemoveFileSpecW, PathCombineW
```

`MZ` é a marca do PE, desde os anos 1980. As **importações** dizem de que bibliotecas do Windows ele depende.

## Funções que merecem atenção

| Conjunto importado | Pode servir para |
| --- | --- |
| rede (`WinHttp…`, `Internet…`) | falar com um servidor |
| registro (`RegSetValue…`) | guardar configuração, ou iniciar sozinho |
| serviços (`CreateService…`) | instalar-se |
| memória de **outro** processo | mexer em outros programas |
| criptografia (`Crypt…`, `BCrypt…`) | proteger dados, ou sequestrá-los |

Quase todas aparecem em programas honestos. Pergunte se combinam com o que ele **diz** que faz. Uma calculadora não precisa criar serviço.

## Sinais no mapa

| Sinal | Por quê |
| --- | --- |
| poucas importações, arquivo grande | o resto pode estar [empacotado](/conceitos/empacotados-e-ofuscados) |
| seções com nomes incomuns | outra ferramenta montou o arquivo |
| escrita **e** execução juntas | código criado na hora |
| data de compilação no futuro, ou em 1992 | forjada, ou apagada de propósito |
| dados depois do fim oficial | algo foi colado ali; instaladores também fazem isso |
| assinatura digital ausente ou inválida | não se sabe quem fez |

A **assinatura** diz quem publicou, e não que é bom. Certificados também são roubados.

- [ ] Marca e arquitetura
- [ ] Seções, tamanhos e permissões
- [ ] Importações comparadas com a função anunciada
- [ ] Data de compilação, com um pé atrás
- [ ] Assinatura e recursos

> [!nao] Um sinal sozinho não condena
>
> Jogos usam proteção contra cópia que parece empacotador. Instaladores guardam dados no fim. Junte três ou quatro sinais antes de formar opinião.

> [!atencao] No macOS
>
> O formato se chama **Mach-O**. As ideias são as mesmas: marca, mapa, seções, bibliotecas. Use `otool -l` para ver.
