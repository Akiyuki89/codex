> [!definicao]
>
> O **Sealed Secrets** é um programa no cluster que **abre segredos lacrados**. Você lacra com a chave **pública**, põe o resultado no Git, e ele cria o Secret de verdade.

> [!analogia] A caixa de correio de ferro
>
> Qualquer pessoa pode **enfiar** uma carta pela fenda. Depois que caiu, nem quem escreveu consegue pegar de volta. Só abre quem tem a **chave da caixa**, e ela está pendurada dentro da casa. A fenda é a chave pública. A casa é o cluster.

```animacao
caixa-de-correio-argocd
```

## Instalar

Duas peças: o programa no cluster e o comando `kubeseal` na sua máquina.

```bash
kubectl apply -f https://github.com/bitnami/sealed-secrets/releases/download/v0.41.2/controller.yaml
kubeseal --version
```

```text
kubeseal version: 0.41.2
```

## Lacrar

Crie o Secret **só no arquivo**, sem mandar ao cluster, e passe pela fenda:

```bash
kubectl create secret generic banco -n loja-teste \
  --from-literal=senha=uva-verde-42 --dry-run=client -o yaml > banco.yaml

kubeseal --format yaml < banco.yaml > banco-selado.yaml
rm banco.yaml
```

O resultado, com o texto cifrado encurtado aqui:

```yaml banco-selado.yaml
apiVersion: bitnami.com/v1alpha1
kind: SealedSecret
metadata:
  name: banco
  namespace: loja-teste
spec:
  encryptedData:
    senha: AgAtr9UsH6OuaedOF9Zc9bibj1PbiIODp0cV6CKEvioeeo0KnYN4oi...
  template:
    metadata:
      name: banco
      namespace: loja-teste
```

Este vai para o Git. O `banco.yaml` aberto foi apagado, e é bom que o `.gitignore` também o conheça.

## O Argo CD entrega o lacre

```text
GROUP        KIND          NAMESPACE   NAME   STATUS  HEALTH   MESSAGE
bitnami.com  SealedSecret  loja-teste  banco  Synced  Healthy  sealedsecret.bitnami.com/banco created
```

O Argo CD só viu o texto cifrado. Quem abriu foi o programa no cluster:

```bash
kubectl get secret banco -n loja-teste -o jsonpath='{.data.senha}' | base64 -d
```

```text
uva-verde-42
```

A aplicação usa o Secret `banco` como qualquer outro.

## O lacre tem endereço

Copiamos o mesmo arquivo para `loja-producao`:

```text
no key could decrypt secret (senha)
```

Foi de propósito. O nome e o namespace entram na conta do lacre. Assim, quem tem acesso só ao teste não consegue abrir, no namespace dele, um segredo de produção que viu no Git.

Mudou o nome do Secret? Lacre de novo.

## Acrescentar um campo

Para somar um valor sem reabrir os outros:

```bash
kubectl create secret generic banco -n loja-teste \
  --from-literal=usuario=vitrine --dry-run=client -o yaml \
  | kubeseal --format yaml --merge-into banco-selado.yaml
```

## A chave é o tesouro

A chave privada é um Secret em `kube-system`:

```bash
kubectl get secret -n kube-system -l sealedsecrets.bitnami.com/sealed-secrets-key
```

```text
NAME                      TYPE                DATA   AGE
sealed-secrets-key8sx5b   kubernetes.io/tls   2      54s
```

Se o cluster se perder sem uma cópia dela, os arquivos no Git viram ruído. Copie e guarde **fora do Git**, num cofre de senhas:

```bash
kubectl get secret -n kube-system \
  -l sealedsecrets.bitnami.com/sealed-secrets-key -o yaml > chave-do-lacre.yaml
```

O programa cria uma chave nova a cada 30 dias e continua guardando as antigas para abrir o que já existe. Refaça a cópia de tempos em tempos.

> [!sim] Um segredo por namespace, lacrado por quem o conhece
>
> A pessoa que tem a senha lacra e abre o *pull request*. Quem revisa não precisa ver o valor.

> [!nao] Achar que a chave nova trocou a senha
>
> Renovar a chave do lacre não muda o que está dentro. Se uma senha vazou, troque a **senha** e lacre de novo.

> [!atencao] Lacre para cada cluster
>
> Cada cluster tem a própria chave. Um arquivo lacrado para o teste não abre em produção. Para lacrar sem acesso ao cluster, no CI por exemplo, guarde a parte pública com `kubeseal --fetch-cert > publica.pem` e use `kubeseal --cert publica.pem`. Essa parte pode ser compartilhada sem medo.
