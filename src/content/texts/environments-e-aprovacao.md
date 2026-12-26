> [!definicao]
>
> Um **environment** é um destino com nome, como `producao`, que tem segredos, variáveis e **regras de proteção** próprias.

> [!analogia] A porta com dois cadeados
>
> Para lançar um foguete, não basta apertar o botão. Alguém autorizado precisa girar a **segunda chave**. Até lá, o cofre com os códigos continua fechado.

```animacao
segunda-chave
```

## No workflow

```yaml
jobs:
  homologacao:
    runs-on: ubuntu-latest
    environment: homologacao
    steps:
      - run: ./publicar.sh

  producao:
    needs: homologacao
    runs-on: ubuntu-latest
    environment:
      name: producao
      url: https://loja.exemplo.com
    steps:
      - env:
          CHAVE: ${{ secrets.CHAVE_DE_DEPLOY }}
        run: ./publicar.sh
```

O nome do segredo é o mesmo, e cada ambiente entrega **o seu valor**.

## As regras

| Regra | Para quê |
| --- | --- |
| **Required reviewers** | Até 6 pessoas ou times. Basta uma aprovar |
| **Prevent self-review** | Quem disparou não pode aprovar |
| **Wait timer** | Espera de 1 minuto a 30 dias |
| **Deployment branches and tags** | Só a `main` ou `v*` podem publicar |

> [!atencao] Repositório privado e plano gratuito
>
> Exigir revisor e tempo de espera em repositório **privado** só existe no GitHub Enterprise. Nos planos Free, Pro e Team, essas regras valem para repositórios públicos. Restringir a branch funciona também no Pro e no Team.

> [!sim] Limite a branch sempre
>
> Mesmo sem aprovação humana, marcar **só a `main`** impede que uma branch qualquer leia os segredos de produção.

Um job pode esperar aprovação por até **30 dias**. Depois disso, falha.
