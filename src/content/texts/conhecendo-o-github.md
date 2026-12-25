> [!definicao]
>
> O **GitHub** hospeda repositórios Git e acrescenta o que o Git não tem: revisão de código, tarefas, automação e controle de acesso.

## O que tem em um repositório

- **Code:** os arquivos, os branches e o histórico.
- **Issues:** bugs, ideias e tarefas.
- **Pull requests:** propostas de mudança, com revisão.
- **Actions:** automações, como testes e deploy.
- **Security:** alertas de dependências e de senhas vazadas.
- **Settings:** acessos, regras dos branches e integrações.

## Colocar um projeto no ar

```bash
git init
git add .
git commit -m "chore: primeiro commit"
gh repo create loja --private --source=. --push
```

Pelo site, crie um repositório **vazio** e depois:

```bash
git remote add origin git@github.com:ana/loja.git
git push -u origin main
```

> [!atencao] Antes de deixar público
>
> O histórico inteiro vai junto, inclusive a senha que você apagou no segundo commit. Veja [Segredos no repositório](/conceitos/segredos-no-repositorio).

## O que todo repositório precisa

| Arquivo | Para quê |
| --- | --- |
| `README.md` | O que é, como rodar e como contribuir |
| `.gitignore` | O que não versionar |
| `LICENSE` | O que os outros podem fazer com o código |
| `CONTRIBUTING.md` | Como enviar mudanças |
| `SECURITY.md` | Como avisar sobre uma falha |

### README

Quem chega quer três respostas: o que é isto, como eu rodo e onde peço ajuda. Coloque os comandos exatos.

### Licença

Sem licença, o código público continua sendo **só seu**: os outros podem ver, mas não têm permissão de usar. MIT e Apache 2.0 são as mais comuns entre as permissivas.

---

## Quem pode o quê

Os papéis vão de *Read* a *Admin*, passando por *Triage*, *Write* e *Maintain*. Em uma organização, dê acesso às **equipes**, não às pessoas, e comece pelo menor papel que resolve.
