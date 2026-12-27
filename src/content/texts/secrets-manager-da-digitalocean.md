> [!definicao]
>
> Um **segredo** é qualquer valor que abre uma porta: senha do banco, chave do pagamento, token. O **Secrets Manager** guarda esses valores cifrados e os entrega a quem tem permissão, na hora em que precisa. Ficou pronto para uso geral em 1º de dezembro de 2026.

> [!analogia] O quadro de chaves da recepção
>
> No hotel, as chaves não ficam espalhadas nos bolsos. Ficam **no quadro da recepção**, e o funcionário pega a que precisa. Trocaram a fechadura do 12? Penduram a chave nova no mesmo gancho. Quem pede “a chave do 12” recebe sempre a certa.

```animacao
chaveiro-do-hotel-digitalocean
```

## Criar e ler

Digite os valores em um arquivo temporário, para que não fiquem no histórico do terminal:

```bash
umask 077
nano segredo.env        # uma linha por valor: PASSWORD=...
doctl secrets create quiosque-banco --region nyc3 \
  --from-env-file segredo.env
rm segredo.env
```

```bash
doctl secrets list
doctl secrets get quiosque-banco --region nyc3
doctl secrets get quiosque-banco --region nyc3 --key PASSWORD --raw
```

Sem `--raw`, o valor aparece escondido. Use `--raw` só dentro de um script, e nunca em um registro.

## Trocar um valor

```bash
doctl secrets set quiosque-banco --region nyc3 --from-env-file novo.env
doctl secrets list-versions quiosque-banco --region nyc3
```

Cada mudança cria uma **versão**. Ficam as cinco últimas, e dá para voltar a uma delas pelo painel. Apagou o segredo sem querer? Há 7 dias para usar `doctl secrets restore`.

## A troca de senha, na ordem

Mudar no cofre **não** muda no banco. Para trocar sem parar o sistema:

**Trocar sem derrubar**

```fluxo
Crie um segundo usuário no banco | os dois funcionam
Ponha o novo no cofre | mesma chave, versão nova
Reinicie a aplicação | ela lê o valor novo
Confira que ninguém usa o antigo | olhe as conexões
Apague o usuário antigo | fim
```

## Quem usa

| Onde roda | Como recebe |
| --- | --- |
| [Droplet](/conceitos/droplets) | O script de partida lê com `doctl secrets get` |
| [DOKS](/conceitos/doks) | Arquivo montado no pod, por um componente oficial |
| [App Platform](/conceitos/variaveis-no-app-platform) | Variáveis cifradas do próprio app |
| [Managed Agents](/conceitos/managed-agents-na-digitalocean) | O balcão de ferramentas usa sem mostrar |

No DOKS, instale o componente com o Helm e diga qual segredo vira arquivo:

```bash
helm install csi-secrets-store-provider-do \
  oci://ghcr.io/digitalocean-packages/csi-secrets-store-provider-do \
  --version 0.1.0 -n kube-system
```

```yaml segredo-no-pod.yaml
apiVersion: secrets-store.csi.x-k8s.io/v1
kind: SecretProviderClass
metadata:
  name: quiosque-banco
spec:
  provider: do-secrets-manager
  parameters:
    secrets: |
      - secretName: quiosque-banco
        region: nyc3
        fileName: senha-do-banco
        key: PASSWORD
```

O cluster precisa de um token só com o escopo `secret:read`. A versão do componente ainda é `0.1.0`, então teste antes.

## Limites e preço em 27/12/2026

- Até 25 segredos o mês inteiro e 100 mil leituras: grátis. Depois, US$ 0,40 por segredo ao mês e US$ 0,05 por 10 mil leituras.
- Cada segredo cabe em 512 KiB e mora em **uma** região. Não há cópia automática para outra.
- O provider do Terraform (2.115.0) ainda não tem recurso para ele. É até bom: valor de segredo no Terraform acaba no [estado](/conceitos/terraform-em-time-na-digitalocean).

> [!atencao] Quem lê um lê todos
>
> A permissão `secret:read` alcança todos os segredos do time. Para separar produção de teste, use [times](/conceitos/times-e-papeis-na-digitalocean) diferentes.

> [!nao] Buscar a cada pedido
>
> Leia o segredo quando o programa liga e guarde na memória. Ler a cada pedido deixa tudo lento, gasta leituras e derruba o site se o cofre demorar.
