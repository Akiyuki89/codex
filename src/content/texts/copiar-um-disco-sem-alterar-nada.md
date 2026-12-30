> [!definicao]
>
> Uma **imagem forense** é a cópia de **todos** os bytes de um disco, na ordem, incluindo o espaço marcado como livre. **Bit a bit** quer dizer sem escolher: nada fica de fora. O resultado é um arquivo só, que se examina no lugar do disco verdadeiro.

> [!analogia] O livro raro e a copiadora
>
> A biblioteca não empresta o livro de 1820. Ela o abre com luvas e fotografa **todas** as páginas, inclusive as em branco e as que têm um rabisco no canto. O pesquisador trabalha nas fotos, risca, dobra, amplia. O livro volta para o cofre. E foi na página “em branco” que apareceu a marca do lápis.

```animacao
livro-raro-e-a-copiadora
```

## O que se perde ao copiar arquivos

Arrastar as pastas para outro disco leva os arquivos que **aparecem**. Ficam para trás:

- os **apagados** que ainda não foram cobertos;
- as datas originais, trocadas pela data da cópia;
- os restos no fim dos blocos;
- o que está fora das partições.

É ali que as histórias costumam estar.

## Só de olhar, altera

Ligar um pendrive em um computador comum já pode **escrever** nele: datas de acesso, arquivos de miniatura, pastas de lixeira. O **bloqueador de escrita** é um aparelho entre o disco e o computador que deixa passar leituras e barra escritas.

Sem o aparelho, o Linux tem um recurso mais fraco, que ajuda em treino:

```bash
sudo blockdev --setro /dev/sdX     # marca o disco como só leitura
sudo blockdev --getro /dev/sdX     # 1 = só leitura
```

:::perigo
Confira o nome do disco **duas vezes**, com `lsblk`. Trocar a origem pelo destino apaga a prova, ou o seu computador.
:::

## Copiar

Para treinar sem risco, usamos um pendrive de mentira: um arquivo de 8 MB, formatado como um pendrive de verdade.

```bash
sha256sum pendrive.img
dd if=pendrive.img of=copia1.dd bs=1M status=none
sha256sum copia1.dd
```

```text saída
f9a1954ad398eafd4a15bd86cc646de55c2a0f11e9e4a77c1353cec2d04075eb  pendrive.img
f9a1954ad398eafd4a15bd86cc646de55c2a0f11e9e4a77c1353cec2d04075eb  copia1.dd
```

- `if` é a **origem** (*input file*); `of`, o **destino** (*output file*);
- `bs=1M` lê de um em um megabyte, para ir mais rápido.

Os dois números iguais dizem: a cópia é idêntica, até o último byte.

## A cópia de trabalho

Faça uma **segunda** cópia e trabalhe nela. A primeira fica guardada. Veja o que uma simples gravação faz com o hash:

```bash
cp copia1.dd trabalho.dd
printf 'oi' | dd of=trabalho.dd bs=1 seek=7000000 conv=notrunc status=none
sha256sum copia1.dd trabalho.dd | cut -c1-24,65-
```

```text saída
f9a1954ad398eafd4a15bd86  copia1.dd
edd57ca5be9429d6bce5d00a  trabalho.dd
```

Duas letras em 8 milhões, e o hash não tem nada parecido.

## O que a cópia trouxe

Os arquivos que aparecem, e um que não deveria mais existir:

```bash
fls -r copia1.dd | grep txt
```

```text saída
r/r 4:	lista.txt
r/r * 5:	_abarito.txt
```

O `*` marca um arquivo **apagado**. Uma cópia comum não o teria levado. Como recuperá-lo é o assunto de [arquivos apagados](/conceitos/sistema-de-arquivos-e-arquivos-apagados).

## Quando o disco tem defeito

O `dd` para no primeiro erro. O `ddrescue` continua, anota as falhas em um mapa e volta para tentar de novo, começando pelo que é fácil. Em um disco que está morrendo, ligue o mínimo de vezes possível.

## Formatos

| Formato | Para quê |
| --- | --- |
| bruto (`.dd`, `.img`) | simples, todo programa lê; ocupa o disco inteiro |
| E01 | comprimido, guarda hash e dados do caso dentro |
| AFF4 | aberto, bom para discos enormes |

## Não desligue ainda

| Situação | Por quê |
| --- | --- |
| disco **criptografado** e destravado | desligado, vira um cofre sem chave |
| há processo suspeito rodando | a [memória](/conceitos/memoria-com-volatility) some |
| servidor na nuvem | faça um *snapshot* do disco |

E um limite dos **SSDs**: eles limpam sozinhos os espaços apagados, com um recurso chamado **TRIM**, mesmo ligados a um bloqueador. Em um SSD, apagado costuma ser apagado de verdade, e o hash do original pode mudar entre duas leituras. Anote isso no laudo.

- [ ] Fotografei o equipamento e os cabos
- [ ] Bloqueador conectado, testado antes
- [ ] Hash do original e da cópia, iguais
- [ ] Segunda cópia feita, original lacrado
- [ ] Ferramenta e versão anotadas

> [!nao] “Vou só dar uma olhadinha”
>
> Ligar o computador suspeito para espiar muda centenas de arquivos: registros, datas, atualizações. Se já foi feito, anote a hora e o que foi aberto.

> [!atencao] Teste o bloqueador
>
> Antes de cada caso, ligue nele um pendrive seu, tente gravar e confira o hash. Um aparelho com defeito não avisa.
