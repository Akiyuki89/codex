> [!definicao]
>
> Você mudou uma linha, e o diff mostra o **arquivo inteiro**. Quase sempre são os finais de linha.

- **LF:** um caractere invisível no fim da linha. Linux e macOS.
- **CRLF:** dois caracteres. Windows.

O texto parece igual, mas, para o Git, todas as linhas mudaram.

## A solução é do projeto

Crie um `.gitattributes` na raiz, versionado, e ele vale para todos:

```text .gitattributes
* text=auto
*.sh   text eol=lf
*.bat  text eol=crlf
*.png  binary
```

- **`text=auto`:** o Git guarda sempre com LF e detecta o que é texto.
- **`eol=lf`:** sai com LF também no Windows. Script de shell com CRLF não roda.
- **`binary`:** não mexe nem mostra diferença.

Aplique uma vez ao que já existe, em um commit só para isso:

```bash
git add --renormalize .
git commit -m "chore: normaliza os finais de linha"
```

## E o autocrlf?

É a configuração **de cada pessoa**, que o `.gitattributes` substitui com vantagem. Em projeto sem ele:

| Sistema | Valor |
| --- | --- |
| Windows | `git config --global core.autocrlf true` |
| Linux e macOS | `git config --global core.autocrlf input` |

## Conferir

```bash
git ls-files --eol
```

```text
i/lf    w/crlf  attr/text=auto   relatorio.txt
```

No repositório está com LF (`i/`), e na sua pasta, com CRLF (`w/`). Está certo.
