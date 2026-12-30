> [!definicao]
>
> O **sistema de arquivos** é a organização do disco: um **índice** com nomes, datas e endereços, e os **blocos**, onde fica o conteúdo. Um **arquivo apagado** é um arquivo cujo registro no índice foi marcado como livre. O conteúdo permanece até que outro arquivo use aqueles blocos.

> [!analogia] O índice do livro de receitas
>
> Você riscou “pudim, página 40” do índice. Quem procura pelo índice não acha pudim. A **página 40** continua lá, inteira, até alguém colar outra receita por cima. Se colarem uma receita menor, sobra um pedaço de pudim aparecendo embaixo.

```animacao
indice-do-livro-de-receitas
```

## Três camadas

| Camada | Exemplo | Pergunta |
| --- | --- | --- |
| nome | `gabarito.txt` | como se chamava? |
| registro | tamanho, datas, blocos | quando mudou? |
| conteúdo | os blocos | o que dizia? |

Cada uma pode sobreviver sem a outra. Há nomes sem conteúdo e conteúdo sem nome.

## Achar

Usamos **The Sleuth Kit**, um conjunto de comandos livre, em uma cópia de treino:

```bash
fls -r copia.dd
```

```text saída
r/r 3:	PENDRIVE    (Volume Label Entry)
d/d 4:	fotos
r/r 5:	lista.txt
r/r * 6:	_abarito.txt
```

- `r/r` é arquivo; `d/d`, pasta;
- `*` quer dizer **apagado**;
- o número é o endereço do registro.

O nome aparece como `_abarito.txt`. No formato **FAT**, dos pendrives, apagar troca só a **primeira letra** por uma marca. O resto ficou.

## Ler o registro

```bash
istat copia.dd 6
```

```text saída
Directory Entry: 6
Not Allocated
File Attributes: File, Archive
Size: 3621

Directory Entry Times:
Written:	2026-12-10 22:14:00 (-03)
Accessed:	2026-12-10 00:00:00 (-03)
Created:	2026-12-10 22:14:00 (-03)

Sectors:
68 69 70 71 72 73 74 75 
```

O tamanho, a data e os setores ainda estão lá.

## Trazer de volta

```bash
icat -r copia.dd 6 > recuperado.txt
head -n 3 recuperado.txt
```

```text saída
Gabarito provisório
1-B 2-C 3-A
1-B 2-C 3-A
```

O conteúdo voltou. Neste treino, temos o original para comparar, e os hashes batem:

```text saída
recuperado 8eb98ce8f983a38c02a9550f12c6e84c
original   8eb98ce8f983a38c02a9550f12c6e84c
```

## Quando não volta

Alguém continua usando o pendrive e grava um arquivo novo:

```bash
mcopy -i copia.dd ferias.txt ::/
icat -r copia.dd 6 | head -c 60
```

```text saída
r/r 5:	lista.txt
r/r 6:	ferias.txt

registro 6: Fotos das férias: praia, sol, sorvete. Fotos das férias: p
```

O registro 6 foi reaproveitado pelo arquivo novo. O gabarito sumiu, porque os mesmos blocos agora têm férias. Por isso, a primeira regra é **parar de usar** o disco.

## Sem índice nenhum

E se o disco foi formatado? Muitos tipos de arquivo começam com uma marca própria:

| Tipo | Começa com |
| --- | --- |
| JPEG | `FF D8 FF` |
| PDF | `%PDF` |
| PNG | `89 50 4E 47` |
| ZIP, DOCX, XLSX | `50 4B 03 04` |

Procurar essas marcas no disco inteiro chama-se ***file carving***, algo como “esculpir arquivos”. Ferramentas como o PhotoRec fazem isso. Um exemplo do princípio:

```py esculpir.py
disco = open("formatado.dd", "rb").read()

inicio = disco.find(bytes.fromhex("ffd8ff"))
fim = disco.find(bytes.fromhex("ffd9"), inicio) + 2
print(f"JPEG do byte {inicio} ao {fim}: {fim - inicio} bytes, setor {inicio // 512}")
open("achado.jpg", "wb").write(disco[inicio:fim])
```

O resultado:

```text saída
JPEG do byte 120320 ao 122342: 2022 bytes, setor 235
achado.jpg: JPEG image data, JFIF standard 1.01, aspect rati
```

Volta o conteúdo, sem nome e sem data. Se o arquivo estava espalhado em pedaços, volta quebrado.

## Cada sistema é um caso

- **NTFS** (Windows): o registro na tabela, a **MFT**, costuma sobreviver bastante.
- **ext4** (Linux): apagar limpa os endereços dos blocos. Recuperar é bem mais difícil.
- **SSD**: o **TRIM** limpa os blocos livres. Conte com nada.
- **Lixeira**: nem foi apagado. É só uma pasta.

## O outro lado: apagar de verdade

Vai doar o computador? Apagar e esvaziar a lixeira não basta, como você viu. O caminho seguro é ter o disco **criptografado** desde o começo e destruir a chave. Veja [criptografia de disco](/conceitos/criptografia-de-disco).

> [!nao] Data não é confissão
>
> Muitos programas mexem nas datas, e relógio errado existe. No FAT, a hora é gravada **sem fuso**. Compare com outra fonte antes de concluir.

> [!atencao] Interface gráfica
>
> O **Autopsy** é uma janela por cima do Sleuth Kit, livre e boa para começar. O que você viu aqui é o que ele faz por baixo.
