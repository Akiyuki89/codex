> [!definicao]
>
> **SSO** (*single sign-on*, entrada única) é usar **a conta que a pessoa já tem** (GitHub, Google, Okta) para entrar no Argo CD, sem criar outra senha.

> [!analogia] A pulseira do hotel
>
> No hotel, a recepção confere seu documento **uma vez** e põe uma pulseira no seu pulso. A piscina, o restaurante e a academia não pedem documento: olham a cor da pulseira. O provedor de identidade é a recepção. O Argo CD é a piscina: confia na pulseira e lê nela a sua cor, que é o seu **grupo**.

```animacao
pulseira-do-hotel-argocd
```

## Três jeitos de entrar

| Jeito | Para quem | Cuidado |
| --- | --- | --- |
| `admin` | o primeiro dia | desligue depois |
| Conta local | robôs e emergência | não tem grupos nem segundo fator |
| SSO | pessoas | precisa de um provedor |

## Conta local

As contas são linhas no ConfigMap `argocd-cm`. `login` permite entrar com senha; `apiKey` permite gerar token:

```yaml argocd-cm.yaml
data:
  accounts.ana: login
  accounts.robo: apiKey
```

```bash
argocd account list
argocd account update-password --account ana \
  --current-password "$SENHA_DO_ADMIN" --new-password "$SENHA_DA_ANA"
argocd account generate-token --account robo --expires-in 24h
```

```text
NAME   ENABLED  CAPABILITIES
admin  true     login
ana    true     login
robo   true     apiKey
```

Um detalhe que confunde: `--current-password` é a senha **de quem está logado** (aqui, o admin), e não a antiga da Ana.

## SSO com o GitHub

O Argo CD traz junto o **Dex**, um tradutor: de um lado ele fala com o GitHub, o Google ou o LDAP; do outro, fala com o Argo CD sempre do mesmo jeito.

1. No GitHub, crie um *OAuth App* na organização. O endereço de retorno é o do seu Argo CD mais `/api/dex/callback`.
2. Guarde o segredo no Secret `argocd-secret`, na chave `dex.github.clientSecret`.
3. Configure:

```yaml argocd-cm.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-cm
  namespace: argocd
  labels:
    app.kubernetes.io/name: argocd-cm
    app.kubernetes.io/part-of: argocd
data:
  url: https://argocd.loja.exemplo
  dex.config: |
    connectors:
      - type: github
        id: github
        name: GitHub
        config:
          clientID: Iv1.exemplo
          clientSecret: $dex.github.clientSecret
          orgs:
            - name: loja-exemplo
```

O cifrão em `$dex.github.clientSecret` manda buscar o valor no `argocd-secret`. A senha não fica no ConfigMap.

O campo `orgs` é o porteiro. **Sem ele, qualquer conta do GitHub no mundo consegue entrar.**

Depois disso, a tela de entrada ganha um botão do GitHub, e a linha de comando usa:

```bash
argocd login argocd.loja.exemplo --sso
```

**O caminho da entrada**

```fluxo
Você clica em entrar com o GitHub
O Dex manda você para o GitHub
O GitHub confirma quem você é
O Dex entrega ao Argo CD seu nome e seus times
O RBAC decide o que esses times podem
```

## Provedor que já fala OIDC

Okta, Keycloak, Entra ID e outros falam o protocolo **OIDC** direto. Nesse caso o Dex é dispensável: use `oidc.config`, com `issuer`, `clientID` e `clientSecret`. O endereço de retorno muda para `/auth/callback`.

## Aposentar o admin

Com o SSO funcionando e alguém do seu time testado como administrador:

```yaml argocd-cm.yaml
data:
  admin.enabled: "false"
```

Nessa ordem. Desligar antes de testar tranca todo mundo do lado de fora. Se acontecer, quem tem acesso ao cluster pelo `kubectl` volta o valor para `"true"`.

> [!sim] SSO para gente, token curto para robô
>
> Quando a pessoa sai da empresa, a conta central é encerrada e o acesso ao Argo CD vai junto.

> [!nao] Todo mundo usando admin
>
> No dia em que alguém apagar produção, o registro vai dizer: foi o admin.

> [!atencao] Entrei e não vejo nada
>
> É o esperado. O SSO só responde **quem é você**. Sem regra para o seu grupo e sem papel padrão, a lista aparece vazia, sem nenhum erro. O próximo passo é o [RBAC](/conceitos/rbac-no-argo-cd).
