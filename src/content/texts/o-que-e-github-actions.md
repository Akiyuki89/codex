> [!definicao]
>
> **GitHub Actions** é a automação embutida no GitHub. Você descreve em um arquivo: **quando acontecer isto, faça aquilo**. Uma máquina temporária executa.

> [!analogia] A casa inteligente
>
> Você configura uma vez: *quando a porta abrir, acenda a luz*. Depois, ninguém precisa lembrar.
>
> No repositório é igual: *quando alguém abrir um pull request, rode os testes*.

```animacao
casa-inteligente
```

## Quatro palavras resolvem quase tudo

| Palavra | O que é | Na casa inteligente |
| --- | --- | --- |
| **Evento** | O que aconteceu | A porta abriu |
| **Workflow** | O arquivo com o combinado | A regra que você criou |
| **Job** | Um conjunto de passos em uma máquina | Um aparelho trabalhando |
| **Step** | Um comando | Acender, tocar, avisar |

## Para que serve

```ramos
Usos comuns
Integração contínua -> testar e verificar cada mudança
Entrega contínua -> gerar o pacote e publicar
Rotina -> limpar, atualizar dependências, gerar relatórios
Repositório -> etiquetar, responder e organizar issues
```

## Sem e com

> [!nao] No computador de alguém
>
> “Na minha máquina passou.” Um esqueceu de rodar os testes, outro tem outra versão do Node, e o deploy depende de quem sabe a senha.

> [!sim] Em uma máquina limpa
>
> Toda mudança passa pelos **mesmos passos**, no mesmo ambiente, com o resultado visível no pull request.

> [!atencao] Não é grátis em tudo
>
> Em repositórios públicos, as máquinas padrão não são cobradas. Em privados, há uma cota mensal e depois paga-se por minuto. Veja [Custo e desempenho](/conceitos/custo-e-desempenho-no-github-actions).
