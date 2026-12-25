> [!definicao]
>
> O `.gitignore` é uma lista do que **não** deve entrar no repositório. Ele fica na raiz do projeto e é versionado junto.

## Um exemplo comentado

```text
# dependências, que se instalam de novo
node_modules/

# arquivos gerados
dist/
coverage/
*.log

# configurações com senhas
.env*
!.env.example
```

- **`pasta/`:** ignora a pasta inteira, em qualquer nível.
- **`*.log`:** ignora pelo final do nome.
- **`/config.json`:** só na mesma pasta do `.gitignore`.
- **`!arquivo`:** exceção, volta a acompanhar.

A regra vale assim: se dá para gerar ou instalar de novo, fica fora. Se é segredo, também.

## “Coloquei no .gitignore e não adiantou”

O arquivo já estava versionado. O `.gitignore` só impede a **entrada** de arquivos novos. Para o Git parar de acompanhar e manter o arquivo no disco:

```bash
git rm --cached .env
git commit -m "chore: para de versionar o .env"
```

> [!atencao] A senha continua no histórico
>
> Tirar o arquivo agora não apaga as versões antigas. Troque a senha: veja [Segredos no repositório](/conceitos/segredos-no-repositorio).

## Por que este arquivo está sendo ignorado?

```bash
git check-ignore -v .env
```

```text
.gitignore:4:.env*	.env
```

A regra está na linha 4. E, para coisas só suas, como a pasta do editor, use um arquivo pessoal em vez de encher o do projeto:

```bash
git config --global core.excludesFile ~/.gitignore_global
```
