> [!definicao]
>
> **GitOps** é um modelo de operação em que o **estado desejado** do sistema fica escrito no **Git**, e um **agente** compara esse texto com a realidade o tempo todo, corrigindo a diferença.

> [!analogia] O termostato
>
> Você não liga e desliga o ar-condicionado a cada cinco minutos. Você escreve **22 graus** no termostato e vai viver a vida. Ele mede, compara e age. Abriram a janela? Ele mede de novo e compensa. GitOps é isso: você escreve **o resultado que quer**, e não a lista de botões a apertar.

```animacao
termostato-argocd
```

## As quatro regras

O grupo OpenGitOps resumiu a ideia em quatro princípios:

| Regra | Em português claro |
| --- | --- |
| **Declarativo** | Escreva **como deve ficar**, e não os passos para chegar lá |
| **Versionado e imutável** | Cada versão fica guardada, e o passado não se apaga |
| **Puxado automaticamente** | Um agente busca a mudança sozinho |
| **Reconciliado sempre** | Ele confere de novo, e de novo, mesmo sem mudança |

As duas primeiras o Git já entrega. As duas últimas pedem uma ferramenta, como o [Argo CD](/conceitos/o-que-e-argo-cd) ou o [Flux](/conceitos/argo-cd-e-flux).

## Empurrar ou puxar

Há dois jeitos de uma mudança chegar ao cluster.

| | *Push*: o CI empurra | *Pull*: o agente puxa |
| --- | --- | --- |
| **Quem aplica** | O pipeline, de fora | Um programa, de dentro |
| **Quem tem a chave do cluster** | O pipeline | Ninguém de fora |
| **O cluster precisa abrir a porta?** | Sim, para o pipeline entrar | Não: ele é que sai para buscar |
| **Alguém mexeu à mão** | Ninguém percebe | O agente percebe |
| **Peças para manter** | Menos | Uma a mais |

O *push* não é errado. Para um projeto pequeno, ele tem menos peças. O passo a passo está em [Pipeline para Kubernetes](/conceitos/pipeline-para-kubernetes).

## Sinta com o Git puro

Dá para entender metade do GitOps sem cluster nenhum. Publique a versão 1.5.0 e volte atrás:

```bash
git init -q -b main ambientes && cd ambientes
echo "image: loja/api:1.4.0" > api.yaml
git add . && git commit -qm "API 1.4.0"

echo "image: loja/api:1.5.0" > api.yaml
git commit -qam "API 1.5.0"

git revert --no-edit HEAD > /dev/null
cat api.yaml
git log --format=%s
```

```text
image: loja/api:1.4.0
Revert "API 1.5.0"
API 1.5.0
API 1.4.0
```

O arquivo voltou para a 1.4.0, e a história conta tudo: publicou, desistiu. Num projeto de verdade, `api.yaml` é um manifesto completo, e o agente aplica cada commit.

## O dia a dia muda assim

- **Publicar** vira abrir um *pull request*.
- **Aprovar** vira revisar esse *pull request*.
- **Auditar** vira ler o histórico.
- **Voltar atrás** vira reverter.
- **Recriar o ambiente do zero** vira apontar o agente para o mesmo repositório.

## Os limites

- **Segredo não vai em texto puro para o Git.** Há [três saídas](/conceitos/segredos-no-gitops).
- **Banco de dados não volta com `git revert`.** O manifesto volta; a coluna apagada, não.
- **Emergência pede combinado.** Decida antes quem pode pausar o agente e como a correção chega ao Git depois.

> [!nao] Corrigir direto no cluster
>
> Uma mudança com `kubectl edit` não está no Git. O agente pode desfazê-la, ou ela some na próxima publicação. Corrija no repositório.

> [!atencao] Dois donos, uma briga
>
> Se o pipeline roda `helm upgrade` **e** o agente cuida da mesma aplicação, os dois vão se desfazer para sempre. Cada recurso tem **um** dono só.
