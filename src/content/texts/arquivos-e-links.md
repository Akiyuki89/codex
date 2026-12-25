Para o Linux, o nome e o conteúdo de um arquivo são coisas separadas.

> [!definicao]
>
> O **inode** é a ficha do arquivo no disco: dono, permissões, tamanho, datas e onde estão os dados. O **nome** fica na pasta e apenas aponta para o inode.

Essa separação explica os dois tipos de link.

## Link simbólico e hard link

```animacao
links-simbolicos-e-hard
```

### Link simbólico

É um atalho: um arquivo pequeno que guarda um **caminho**. Pode apontar para pastas e para outros discos. Se o destino some, o link fica quebrado.

### Hard link

É **outro nome para o mesmo inode**. Os dados só são liberados quando o último nome é apagado. Só funciona no mesmo sistema de arquivos, e não vale para pastas.

---

```bash
echo "um" > original
ln original hard          # hard link
ln -s original simbolico  # link simbólico
ls -li                    # -i mostra o número do inode
```

```text Resultado
12 -rw-r--r-- 2 ana ana 3 hard
12 -rw-r--r-- 2 ana ana 3 original
13 lrwxrwxrwx 1 ana ana 8 simbolico -> original
```

`hard` e `original` têm o mesmo inode, `12`, e o número `2` mostra que existem dois nomes para ele. Agora apague o original:

```bash
rm original
cat hard         # um
cat simbolico    # No such file or directory
```

> [!sim] Uso clássico do link simbólico
>
> Um deploy versionado: `/opt/app/atual` aponta para `/opt/app/versao-42`. Trocar de versão é trocar o link.

## Arquivos ocultos

Um nome que começa com ponto fica oculto no `ls`. Não é proteção, é só organização.

```bash
ls -a ~    # .bashrc  .ssh  .gitconfig ...
```

## O tipo está na primeira letra

A primeira letra do `ls -l` diz o que é aquilo.

- **`-`:** arquivo comum.
- **`d`:** diretório.
- **`l`:** link simbólico.
- **`s`:** socket, usado por serviços na mesma máquina.
- **`b` e `c`:** dispositivos, como discos e terminais.

A extensão não define o tipo do arquivo. Para descobrir o que há dentro dele, use `file nome`. Para ver a ficha completa, use `stat nome`.
