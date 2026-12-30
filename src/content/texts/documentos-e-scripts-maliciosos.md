> [!definicao]
>
> Um **documento malicioso** usa um recurso legítimo do Word, do Excel ou do PDF para fazer algo que a pessoa não pediu. **Macro** é um pequeno programa dentro do documento. **Script** é um programa em texto, que o sistema executa linha por linha.

> [!analogia] O cartão de aniversário musical
>
> Você abre, e ele **toca sozinho**. Ninguém apertou botão nenhum: abrir já era o botão. Quase todo cartão musical só quer cantar parabéns. Mas, se um cartão chega de quem você não conhece, dá para descosturar a lateral e ver o que há dentro, sem abrir.

```animacao
cartao-musical
```

## Word e Excel

Os finais dão a primeira pista: `.docx` e `.xlsx` **não** podem ter macro. `.docm`, `.xlsm` e os antigos `.doc` e `.xls` podem.

O pacote livre **oletools** lê tudo sem abrir o Office. Um exemplo de macro, inofensiva, que só mostra uma saudação:

```bash
olevba macro.vba
```

```text saída
|Type      |Keyword             |Description                                  |
|AutoExec  |AutoOpen            |Runs when the Word document is opened        |
|Suspicious|Environ             |May read system environment variables        |
|Suspicious|Chr                 |May attempt to obfuscate specific strings    |
|          |                    |(use option --deobf to deobfuscate)          |
|Suspicious|Base64 Strings      |Base64-encoded strings were detected, may be |
|          |                    |used to obfuscate strings (option --decode to|
|          |                    |see all)                                     |
```

Duas coisas merecem leitura:

- **AutoExec**: roda sozinha ao abrir. É o cartão musical.
- **Suspicious**: lê dados da máquina, monta textos letra por letra com `Chr`.

A terceira linha, *Base64 Strings*, é um **engano** da ferramenta: ela achou que uma palavra comum era Base64. Por isso se lê a macro, e não só a tabela.

`Chr` repetido é um jeito de esconder palavras dos filtros. Uma macro de verdade da contabilidade raramente precisa disso.

Os Offices atuais **bloqueiam** macros de arquivos vindos da internet, por causa da [etiqueta de origem](/conceitos/rastros-no-windows). Por isso as mensagens falsas insistem tanto em “clique em habilitar conteúdo”.

## Sem macro, e ainda perigoso

Um `.docx` pode mandar o Word buscar o **modelo** em outro endereço. Como ele é um ZIP com textos, dá para ver:

```bash
unzip -p convite.docx 'word/_rels/*.rels' | grep -oE 'Target="http[^"]*"[^/]*'
```

```text saída
Target="https://modelos.exemplo.invalid/convite.dotm" TargetMode="External"
```

`External` quer dizer “fora deste arquivo”. Links comuns também aparecem assim. O que chama a atenção é ser um **modelo** (`attachedTemplate`), que é buscado sozinho.

## PDF

Um PDF é texto com partes comprimidas. Palavras que pedem atenção:

| Palavra | O que faz |
| --- | --- |
| `/OpenAction`, `/AA` | algo acontece ao abrir |
| `/JavaScript`, `/JS` | há um programa dentro |
| `/Launch` | tenta iniciar outro programa |
| `/EmbeddedFile` | há um arquivo anexado |
| `/URI` | link; quase sempre comum |

```py olha_pdf.py
import re
import sys

dados = open(sys.argv[1], "rb").read()
for palavra in (b"/OpenAction", b"/AA", b"/JavaScript", b"/Launch", b"/EmbeddedFile", b"/URI"):
    n = len(re.findall(re.escape(palavra) + rb"\b", dados))
    if n:
        print(f"{palavra.decode():<14} {n}")
```

O resultado:

```text saída
/OpenAction    1
/JavaScript    1
```

Um boleto que executa JavaScript **ao abrir**. Não precisa. Para PDFs reais, com partes comprimidas, use o `pdfid.py` e o `pdf-parser.py`, de Didier Stevens.

O golpe mais comum em PDF nem tem código: é um **boleto trocado**, ou uma imagem com link para uma página falsa.

## Scripts

O PowerShell aceita comandos em Base64. É útil para administradores e um disfarce frequente. **Decodificar não executa**:

```bash
echo "$TEXTO" | base64 -d | iconv -f UTF-16LE -t UTF-8
```

```text saída
entrada: VwByAGkAdABlAC0ATwB1AHQAcAB1AHQAIAAnAE8AbABhACAAZABvACAAbABh…
aberto:  Write-Output 'Ola do laboratorio'
```

Para um script cheio de camadas, a regra é trocar o verbo: onde ele **executa** o texto montado, faça-o **imprimir**. E só dentro do laboratório.

## Chegou um agora

- [ ] Não abra, não encaminhe, não imprima
- [ ] Guarde o e-mail original, com o cabeçalho
- [ ] Veja o tipo real e o hash
- [ ] Passe as ferramentas, em uma cópia
- [ ] Quem mais recebeu? Alguém **abriu**?

A última pergunta é a que mais importa para a escola.

## Barrar antes

| Medida | Efeito |
| --- | --- |
| bloquear macros vindas da internet | corta o caminho clássico |
| abrir `.js`, `.vbs` e `.hta` no Bloco de Notas | o clique vira leitura |
| regras de redução de superfície do Defender | Office não cria processos |
| leitor de PDF do navegador, atualizado | menos recursos, menos risco |

> [!nao] “O antivírus não acusou”
>
> Documentos novos passam sem alarme nas primeiras horas. O silêncio do antivírus é uma informação, e não uma liberação.

> [!atencao] Ofereça uma alternativa
>
> Quem recebe currículos e notas **precisa** abrir anexos de estranhos. Dê a essas pessoas um visualizador isolado, na nuvem. Pedir “cuidado” não é um plano.
