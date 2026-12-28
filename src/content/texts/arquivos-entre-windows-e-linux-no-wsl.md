> [!definicao]
>
> O WSL tem **dois sistemas de arquivos** com regras diferentes. O do Linux (`/home/voce`) é rápido, tem permissões e separa maiúsculas de minúsculas. O do Windows aparece em **`/mnt/c`** por uma ponte: é prático para pegar um arquivo, e ruim para trabalhar dentro.

> [!analogia] A cozinha do vizinho
>
> Faltou sal: você atravessa a rua, pega no vizinho e volta. Ótimo. Agora faça o **almoço inteiro** com os ingredientes na casa dele: uma travessia para a cebola, outra para o alho, outra para a colher. O almoço sai, às quatro da tarde. A cozinha dele é boa. O que custa é **atravessar a rua a cada item**.

```animacao
cozinha-do-vizinho-wsl
```

## Quanto custa a travessia

Uma medição real, com 2.000 arquivos de 1 KB, na mesma máquina. É a mediana de três rodadas:

| Tarefa | Em `~` | Em `/mnt/c` |
| --- | --- | --- |
| Criar | 0,05 s | **7,6 s** |
| Ler | 0,008 s | **4,8 s** |
| Apagar | 0,07 s | **2,1 s** |

O seu computador dará outros números, e a distância continua lá. Um `node_modules` tem dezenas de milhares de arquivos pequenos. É o pior caso possível.

```bash
mkdir -p ~/projetos
git clone https://github.com/exemplo/loja.git ~/projetos/loja
```

Já tem o projeto do lado de lá? Clone de novo, em vez de copiar a pasta: o `node_modules` instalado pelo Windows não serve no Linux.

O caminho contrário também existe. No Explorador, escreva `\\wsl.localhost\Ubuntu` na barra de endereço, ou rode `explorer.exe .` dentro da pasta.

## “bad interpreter” e o `^M`

```text
bash: ./a.sh: /bin/bash^M: bad interpreter: No such file or directory
```

O arquivo existe, o Bash existe, e ele jura que não. Repare no **`^M`**. O Windows termina cada linha com **dois** caracteres invisíveis, e o Linux, com um. O que sobra gruda no nome: o sistema procura um programa chamado `bash^M`. Com o Node, a cara é outra:

```text
env: $'node\r': No such file or directory
```

Confirme com `file a.sh`, que responde `with CRLF line terminators`. Conserte:

```bash
sed -i 's/\r$//' a.sh
```

Para não voltar, peça ao Git que guarde sempre no formato do Linux. Na raiz do projeto:

```text .gitattributes
* text=auto eol=lf
*.bat text eol=crlf
```

E, no VS Code, o canto de baixo mostra `CRLF` ou `LF`: clique para trocar.

## O chmod que não pega

```bash
chmod 600 /mnt/c/Users/ana/chave
ls -l /mnt/c/Users/ana/chave
```

O primeiro comando não reclama. O segundo mostra que nada mudou: `-rwxrwxrwx`. O Windows guarda permissões de outro jeito, e a ponte finge que aceitou. O SSH nota:

```text
WARNING: UNPROTECTED PRIVATE KEY FILE!
Permissions 0777 for 'chave' are too open.
This private key will be ignored.
```

**Leve a chave para o Linux**, que é o lugar dela:

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
cp /mnt/c/Users/ana/chave ~/.ssh/
chmod 600 ~/.ssh/chave
```

Precisa mesmo de permissões do lado de lá? Ligue os *metadados* no `/etc/wsl.conf`, rode `wsl --shutdown`, e o `chmod` passa a ser guardado:

```ini /etc/wsl.conf
[automount]
options="metadata,umask=022,fmask=011"
```

## Salvei, e a tela não atualizou

O Vite, o Next e o nodemon esperam um **aviso** do sistema quando um arquivo muda. Medido: um arquivo alterado pelo Windows em `/mnt/c` gerou **zero** avisos no Linux. No disco do Linux, eles chegaram. É um [pedido aberto](https://github.com/microsoft/WSL/issues/4739) há anos.

O conserto é o de sempre: projeto em `~/projetos`, aberto pelo VS Code com a extensão WSL. Sem poder mudar, faça a ferramenta **olhar de tempos em tempos**, que gasta mais processador:

| Ferramenta | Como |
| --- | --- |
| Vite | `server: { watch: { usePolling: true } }` |
| nodemon | `nodemon --legacy-watch` |
| Várias que usam o chokidar | `CHOKIDAR_USEPOLLING=true` |

E se os avisos faltam **dentro** do Linux, com `ENOSPC: System limit for number of file watchers reached`? Não é disco. É o limite de arquivos vigiados:

```bash
cat /proc/sys/fs/inotify/max_user_watches
echo 'fs.inotify.max_user_watches=1048576' | sudo tee /etc/sysctl.d/60-vigias.conf
sudo sysctl --system
```

## Foto.txt e foto.txt

No Linux, são dois arquivos. Em `/mnt/c`, são **um**, e o segundo grava por cima do primeiro. A versão mais comum do problema vai na outra direção: `import './Botao'` funciona no Windows com o arquivo chamado `botao.tsx`, e quebra no Linux e no servidor. Escreva o nome exatamente como ele é.

> [!nao] Mexer nos arquivos do Linux pelo AppData
>
> A pasta do Windows em que o disco mora não é a porta de entrada. Use `\\wsl.localhost`. A Microsoft avisa que alterar aqueles arquivos por fora pode **corromper a distribuição**.

> [!sim] A regra em uma linha
>
> Ferramenta do Linux, arquivo no Linux. Ferramenta do Windows, arquivo no Windows. A ponte é para visitas.
