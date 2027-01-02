> [!definicao]
>
> O **Git LFS** (*Large File Storage*, armazenamento de arquivos grandes) é uma extensão do Git. No repositório fica um **ponteiro**, um texto de três linhas. O arquivo de verdade vai para um depósito à parte e só é baixado na versão que você está usando.

> [!analogia] A ficha da chapelaria
>
> No teatro, ninguém assiste à peça com o casaco no colo. Ele fica na **chapelaria**, e você entra com uma **fichinha numerada** no bolso. A ficha não esquenta, e diz exatamente qual casaco é o seu. Cem fichas cabem na mão; cem casacos, não.

```animacao
ficha-da-chapelaria-cpp
```

## O problema, em números

Código é texto. O Git guarda a história dele em pouco espaço, porque uma versão se parece muito com a outra. Uma textura é diferente: troque uma cor e quase todos os bytes mudam.

| Arquivo | Tamanho | Trocas em um ano | Na história do Git |
| --- | --- | --- | --- |
| `jogador.cpp` | 20 KB | 100 | Uns poucos KB a mais |
| `cenario.psd` | 80 MB | 100 | Perto de 8 GB |

E cada `git clone` traz **a história inteira**. Com o LFS, traz só a versão atual.

## O ponteiro

É isto que fica no Git no lugar do arquivo. Vou criar uma "textura" de 3 MB e pedir o ponteiro dela:

```bash
head -c 3000000 /dev/zero > heroi.png
git lfs pointer --file=heroi.png
```

```text saída
version https://git-lfs.github.com/spec/v1
oid sha256:35bce4eae54ec8e6cc2868baa8d157914d6ae2858811b4cc0c078c94460fa26f
size 3000000
```

O `oid` é a impressão digital do conteúdo. Dois arquivos iguais têm a mesma, e o depósito guarda um só. Se você abrir uma imagem e encontrar essas linhas dentro, faltou instalar o LFS ou rodar `git lfs pull`.

## Preparar o projeto

O artigo [Git LFS](/conceitos/git-lfs) explica a ferramenta. Para um jogo, a preparação é esta:

```bash
git lfs install
git lfs track "*.png" "*.psd" "*.fbx" "*.blend" "*.wav"
git add .gitattributes
git commit -m "Arquivos de arte vão para o LFS"
```

As regras vão para o arquivo `.gitattributes`, que toda a equipe recebe:

```text .gitattributes
*.png   filter=lfs diff=lfs merge=lfs -text
*.psd   filter=lfs diff=lfs merge=lfs -text lockable
*.blend filter=lfs diff=lfs merge=lfs -text lockable
*.wav   filter=lfs diff=lfs merge=lfs -text
*.cpp   text
*.h     text
```

Faça isso **antes** de pôr a primeira imagem. O que já entrou no Git comum continua na história. Para consertar existe o `git lfs migrate`, que reescreve o passado e obriga todos a baixar de novo.

## Binário não se junta

Duas pessoas mudam o mesmo `.cpp` em pontos diferentes, e o Git junta. Duas pessoas mudam o mesmo `.blend`, e **uma perde o trabalho**. Não existe como juntar duas esculturas.

O `lockable` ali em cima ajuda. O arquivo fica só para leitura até alguém pedir a vez:

```bash
git lfs lock arte/cenario.blend      # é meu por enquanto
git lfs locks                        # quem está com o quê
git lfs unlock arte/cenario.blend
```

Nem todo servidor aceita travas. Confira no seu antes de contar com elas. E elas funcionam melhor quando todos trabalham perto do ramo principal: uma trava não sabe de ramos.

## O que vai e o que não vai

| Arquivo | Onde |
| --- | --- |
| Código, receitas, cenas em texto | Git comum |
| Originais: `.psd`, `.blend`, `.wav` | LFS |
| Imagens e modelos que o jogo usa | LFS |
| Gerados na montagem: texturas comprimidas, pacotes | Nenhum: no `.gitignore` |
| Pasta `build`, `Intermediate`, `Library` | Nenhum |
| Vídeos de referência, pastas de ideias | Um drive comum |

Engines trazem formatos próprios. Para Unity e Unreal há modelos prontos de `.gitignore` e `.gitattributes`: comece por eles.

## A conta do servidor

O depósito do LFS é cobrado à parte em quase todo serviço, por espaço guardado **e por download**. Cada rodada do servidor de testes que baixa tudo entra na conta. Duas precauções:

- no trabalho que só compila código, não baixe o LFS. Na ação `actions/checkout` ele já vem desligado, e se liga com `lfs: true`;
- quando precisar dos arquivos, guarde-os em cache entre as rodadas.

Limites e preços mudam: veja a página atual do serviço que você usa.

```ramos
O Git com LFS serve para mim?
Uma a dez pessoas, alguns GB -> Sim, é o caminho comum
Muitos artistas, dezenas de GB por semana -> Considere o Perforce
Só protótipos e game jam -> Git comum, com arquivos pequenos
```

> [!atencao] O clone sem o LFS instalado
>
> Um colega novo clona o projeto, e toda imagem vira um texto de três linhas. O jogo abre com tudo rosa ou nem abre. Ponha no começo do LEIA-ME: instale o Git LFS **antes** de clonar. E faça o jogo avisar com clareza quando um arquivo não for uma imagem.
