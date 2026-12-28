> [!definicao]
>
> No GitOps, **tudo** que define o sistema fica no Git. O **segredo** é a exceção: o que vai para o Git é uma versão **cifrada** dele, ou apenas a **indicação de onde buscá-lo**.

> [!analogia] A receita secreta da avó
>
> A família tem um caderno de receitas que passa por todas as casas. A do molho secreto está lá, mas de que jeito? Ou escrita num **código** que só a cozinha sabe ler. Ou com um bilhete: “**peça à tia Rosa**”. Escrever por extenso e torcer para ninguém reparar não é uma opção.

```animacao
receita-secreta-argocd
```

## Base64 não esconde nada

```bash
kubectl create secret generic banco --from-literal=senha=uva-verde-42 \
  --dry-run=client -o yaml | grep senha
echo dXZhLXZlcmRlLTQy | base64 -d
```

```text
  senha: dXZhLXZlcmRlLTQy
uva-verde-42
```

Base64 é outro jeito de **escrever**, e não um cadeado. Quem lê o repositório lê a senha.

## As três saídas

| | Sealed Secrets | External Secrets | SOPS |
| --- | --- | --- | --- |
| O que vai para o Git | o segredo cifrado | o endereço do segredo | o arquivo cifrado |
| Onde está o original | em lugar nenhum | num cofre (AWS, Vault, Google...) | com quem cifrou |
| Quem abre | um programa no cluster | um programa no cluster | quem tem a chave |
| Precisa de cofre pago | não | sim, ou um próprio | não |
| Trocar a senha | cifrar de novo e fazer commit | trocar no cofre | cifrar de novo e fazer commit |
| Bom para | começar, poucos clusters | empresa que já tem cofre | quem já usa com Flux ou fora do cluster |

```ramos
Qual escolher
Já existe um cofre na empresa? -> sim: External Secrets
Já existe um cofre na empresa? -> não, e uso Argo CD: Sealed Secrets
Já existe um cofre na empresa? -> não, e uso Flux: SOPS
```

## Onde a senha deve ser aberta

Há dois momentos possíveis: **no cluster de destino**, ou **dentro do Argo CD**, enquanto ele monta os manifestos.

A documentação oficial recomenda o primeiro e desaconselha o segundo. O motivo é concreto: o Argo CD guarda os manifestos montados no cache, o Redis, **em texto puro**. Se a senha entra na montagem, ela fica ali, ao alcance de quem alcançar o cache.

Sealed Secrets e External Secrets abrem no destino. O Argo CD só vê o texto cifrado ou o endereço.

## E o SOPS?

O **SOPS** cifra os **valores** de um arquivo e deixa os nomes legíveis. Dá para ver num *pull request* que `senha` mudou, sem ver para quê:

```bash
age-keygen -o chave.txt
sops --encrypt --age "$(age-keygen -y chave.txt)" \
  --encrypted-regex '^(data|stringData)$' banco.yaml > banco.sops.yaml
```

```text
apiVersion: v1
data:
    senha: ENC[AES256_GCM,data:PYuVjPGgQmxrz/T4Onxftw==,iv:Vdn/avuH...,type:str]
kind: Secret
metadata:
    name: banco
    namespace: loja-teste
```

Para abrir, quem tem a chave usa:

```bash
SOPS_AGE_KEY_FILE=chave.txt sops --decrypt banco.sops.yaml
```

O Flux sabe abrir esse arquivo sozinho. O Argo CD, **não**: ele precisa de um *plugin*, que abre a senha durante a montagem. É justamente o caminho desaconselhado acima. Por isso, com Argo CD, prefira uma das outras duas.

## Se a senha já foi para o Git

1. **Troque a senha** no sistema de origem. É o único passo que resolve.
2. Só depois limpe o arquivo.
3. Reescrever o histórico ajuda, mas não traz de volta as cópias já feitas.

Um verificador de segredos no *pull request* evita a próxima vez. Veja [Segredos no repositório](/conceitos/segredos-no-repositorio).

> [!sim] Escolha uma saída para a casa toda
>
> Duas ferramentas são dois jeitos de errar. A escolha entre elas importa menos do que todos usarem a mesma.

> [!nao] Criar o Secret à mão e não contar a ninguém
>
> Funciona até o dia de recriar o cluster. O segredo que só existe lá dentro é o que falta na hora da emergência.

> [!atencao] Quem lê o namespace lê a senha
>
> Todas as saídas terminam num Secret comum no cluster. O Git está protegido; o Secret, só pelas permissões do Kubernetes. Limite quem pode ler Secrets e ligue a [criptografia no armazenamento](/conceitos/criptografia-de-secrets).
