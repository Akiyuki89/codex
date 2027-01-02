> [!definicao]
>
> O **Perforce** (o produto hoje se chama **P4**; antes, Helix Core) é um controle de versão **centralizado**: a história fica em um servidor, e cada computador tem só os arquivos de que precisa. É muito comum em estúdios de jogos, porque lida bem com arquivos enormes que não se juntam.

> [!analogia] A plaquinha "em uso"
>
> Na parede da oficina, cada ferramenta tem o seu gancho. Quem pega a lixadeira pendura no lugar uma **plaquinha com o nome**. Os outros veem na hora: está com a Bia. Ninguém começa a lixar a mesma peça por engano, e ninguém precisa perguntar.

```animacao
plaquinha-em-uso-cpp
```

## Git e Perforce

| | Git com LFS | Perforce |
| --- | --- | --- |
| Onde fica a história | Em cada computador (menos o LFS) | No servidor |
| Trabalhar sem rede | Sim | Com limitações |
| Projeto de alguns terabytes | Sofre | É para isso |
| Baixar só uma pasta | Dá, com ajustes | É o normal |
| Travar um arquivo | Pelo LFS, se o servidor aceitar | De fábrica |
| Ramos pequenos a toda hora | Ótimo | Mais pesado |
| Quem prefere | Programadores | Equipes com muita arte |

Muitos estúdios usam os dois: Git para ferramentas e serviços, Perforce para o jogo.

## As palavras

| Palavra | O que é | No Git seria |
| --- | --- | --- |
| *Depot* | O depósito no servidor | O repositório remoto |
| *Workspace* | O mapa do que você baixa e para onde | O clone |
| *Get latest*, `p4 sync` | Trazer o mais novo | `git pull` |
| *Check out*, `p4 edit` | Avisar "vou mexer neste" | Não existe |
| *Changelist* | Um grupo de mudanças, com número | O commit |
| *Submit* | Enviar ao servidor, para todos | `commit` e `push` juntos |
| *Shelve* | Guardar no servidor sem entregar | Um ramo de rascunho |
| *Stream* | Uma linha de trabalho | Um ramo |

A surpresa para quem vem do Git é o **submit**: não há um passo no meio. Enviou, todo mundo recebe. Por isso o costume é montar e testar **antes**, e pedir revisão com um *shelve*.

## Um dia de trabalho

Pelo terminal. Quase todos usam o programa com janelas, o **P4V**, ou o botão dentro da engine. Os comandos seguem a documentação e pedem um servidor; não foram executados aqui:

```bash
p4 sync                                    # começar o dia com o mais novo
p4 edit Source/Faisca/Jogador.cpp          # vou mexer neste
# ...editar, montar, testar...
p4 diff                                    # rever o que mudou
p4 submit -d "Pulo com tolerância de 0,1 s na borda"
```

Os arquivos chegam ao seu disco **só para leitura**. Se o editor reclamar que não consegue salvar, faltou o `p4 edit`. Os plugins do Visual Studio, da Unreal e da Unity fazem isso sozinhos quando você começa a digitar.

## Um dono por vez

Para código, duas pessoas podem abrir o mesmo arquivo, e o Perforce ajuda a juntar depois. Para arte, o servidor pode impor **exclusividade**. Isso se configura uma vez, por tipo de arquivo, no *typemap*:

```text trecho do typemap
TypeMap:
    binary+l //....uasset
    binary+l //....umap
    binary+l //....fbx
    binary+w //....exe
    text     //....cpp
    text     //....h
```

O `+l` quer dizer "um por vez". O `+w` deixa o arquivo gravável, o que serve para os resultados da montagem. A documentação da Unreal traz uma lista pronta para começar.

Com o `+l` vem um costume da casa: **não durma com o arquivo**. Quem viaja com uma fase aberta para a equipe inteira. O administrador consegue soltar, e o trabalho não enviado se perde.

## Nem tudo no seu disco

O projeto tem 2 terabytes, e um programador de interface precisa de 60 gigabytes. O mapa do *workspace* escolhe:

```text trecho do mapa
//faisca/main/...                 //meu-pc/...
-//faisca/main/ArteOriginal/...   //meu-pc/ArteOriginal/...
```

O sinal de menos tira uma pasta. Errar esse mapa é a causa mais comum de "no meu não aparece".

## Para uma equipe pequena

O Perforce tem uma opção gratuita para equipes pequenas. O limite está na página oficial. O custo maior é outro: **alguém** cuida do servidor, das cópias de segurança e das contas. Serviços na nuvem vendem isso pronto.

```ramos
O que usar?
Você sozinho, ou uma game jam -> Git
Até umas dez pessoas, pouca arte pesada -> Git com LFS
Unreal com vários artistas -> Perforce
Entrou em um estúdio -> O que ele já usa, e aprenda no primeiro dia
```

Saber Git continua valendo em todo lugar. Ter mexido no Perforce, mesmo em um servidor de teste em casa, é um ponto a favor em [entrevistas](/conceitos/entrevistas-para-programador-de-jogos) de estúdios maiores.

> [!atencao] "Quebrei a main" às seis da tarde
>
> Um submit que não compila para duzentas pessoas no dia seguinte. O costume dos estúdios: antes de enviar, trazer o mais novo, montar tudo e abrir o jogo. E nunca enviar na hora de ir embora.
