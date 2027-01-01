> [!definicao]
>
> A entrega fecha o projeto com um **roteiro de testes** que responde a duas perguntas a cada mudança: o que devia funcionar **funciona**? O que devia ser barrado **é barrado**?

> [!analogia] A vistoria dos bombeiros
>
> O fiscal não pergunta "está tudo certo?". Ele **aperta** o alarme, **abre** a saída de emergência e **tenta** entrar pela porta trancada. Volta no mês seguinte e faz igual, porque alguém pode ter posto uma caixa na frente.

```animacao
vistoria-dos-bombeiros-istio
```

## Antes do cluster

Erros de digitação aparecem sem ligar nada:

```bash
istioctl validate -f mesh/
```

```text saída
"mesh/falhas.yaml" is valid
"mesh/zero-trust.yaml" is valid
"mesh/canario.yaml" is valid
"mesh/entrada.yaml" is valid
```

E o `analyze`, com o cluster de testes no ar, procura o que não combina:

```bash
for n in loja financeiro borda; do istioctl analyze -n $n; done
```

```text saída

✔ No validation issues found when analyzing namespace: loja.

✔ No validation issues found when analyzing namespace: financeiro.
Warning [IST0171] (Gateway borda/rua) A condition with a negative status is present: type=Programmed, 
reason=AddressNotAssigned, message=Assigned to service(s) rua-istio.borda.svc.cluster.local:443 and 
rua-istio.borda.svc.cluster.local:80, but failed to assign to all requested addresses: address pending for 
hostname "rua-istio.borda.svc.cluster.local".
Info [IST0102] (Namespace borda) The namespace is not enabled for Istio injection. Run 'kubectl label 
namespace borda istio-injection=enabled' to enable it, or 'kubectl label namespace borda 
istio-injection=disabled' to explicitly mark it as not needing injection.
```

Os dois avisos sobram de propósito. O gateway não ganhou endereço porque aqui não há uma nuvem para dar um. E o namespace `borda` só guarda o gateway, que não precisa de injeção. Aviso conhecido se anota; aviso **novo** se investiga.

## O roteiro

```bash testes.sh
#!/bin/sh
# testes.sh : prova o que passa e o que é barrado. Sai com 1 se algo falhar.
falhas=0
espera() { # descrição, código esperado, comando...
  nome=$1 quer=$2; shift 2
  veio=$("$@" 2>/dev/null)
  if [ "$veio" = "$quer" ]; then echo "ok    $nome"
  else echo "FALHA $nome: esperava $quer, veio ${veio:-nada}"; falhas=$((falhas + 1)); fi
}
rua()     { curl -s -o /dev/null -w '%{http_code}' --cacert "$CERT" --resolve "$RESOLVE" "$@"; }
curioso() { kubectl exec -n loja deploy/curioso -- curl -s -m 4 -o /dev/null -w '%{http_code}' "$@"; }

espera "a loja abre"                  200 rua "$LOJA/"
espera "a compra fecha"               200 rua -X POST "$LOJA/compra"
espera "caminho estranho não entra"   404 rua "$LOJA/admin"
espera "curioso não cobra"            403 curioso -X POST pagamento.financeiro/cobrar
espera "curioso não lê o catálogo"    403 curioso catalogo/itens
IP=$(kubectl get pod -n financeiro -l app=pagamento -o jsonpath='{.items[0].status.podIP}')
espera "nem pelos fundos"             000 curioso -X POST "$IP:8000/cobrar"

echo "$falhas falha(s)"; [ $falhas -eq 0 ]
```

```bash
export LOJA=https://loja.exemplo:8443 RESOLVE=loja.exemplo:8443:127.0.0.1 CERT=cert.pem
sh testes.sh
```

```text saída
ok    a loja abre
ok    a compra fecha
ok    caminho estranho não entra
ok    curioso não cobra
ok    curioso não lê o catálogo
ok    nem pelos fundos
0 falha(s)
```

## Um teste que nunca falha não testa

Tire uma regra e veja se ele percebe:

```bash
kubectl delete authorizationpolicy pagamento -n financeiro
sh testes.sh
```

```text saída
authorizationpolicy.security.istio.io "pagamento" deleted from financeiro namespace
ok    a loja abre
ok    a compra fecha
ok    caminho estranho não entra
FALHA curioso não cobra: esperava 403, veio 200
ok    curioso não lê o catálogo
ok    nem pelos fundos
1 falha(s)
```

Repare: sem a regra do balcão, a tranca dos fundos continua valendo, e só **um** teste acusou. Cada camada tem o seu.

## Na esteira

```yaml trecho .github/workflows/mesh.yml
name: mesh
on: pull_request
jobs:
  testar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: helm/kind-action@v1 # um cluster só para este teste
      - run: |
          curl -sL https://istio.io/downloadIstio | ISTIO_VERSION=1.32.2 sh -
          echo "$PWD/istio-1.32.2/bin" >> "$GITHUB_PATH"
      - run: istioctl validate -f mesh/
      - run: sh scripts/instalar.sh # Gateway API, Istio, a loja e as regras
      - run: sh scripts/testes.sh
```

Este arquivo é um modelo: os comandos foram executados aqui um a um, e a esteira em si, não.

**Da mudança à loja**

```fluxo
Alguém muda uma regra e abre um pedido de revisão
A esteira cria um cluster, instala e testa
Outra pessoa lê e aprova
O Argo CD aplica o que está no Git
O canário leva o frete novo aos poucos
```

## O que você construiu

- Entrada única, com HTTPS, e só a vitrine para fora.
- Cifra entre todos, sem uma linha no programa.
- Canário que volta sozinho.
- Prazo, repetição e descanso conforme o papel de cada um.
- Uma permissão por conversa, e uma tranca nos fundos.
- Medidas para defender a escolha, e testes para mantê-la.

```ramos
O que fazer agora?
Ver tudo desenhado -> Instale o Kiali e o Prometheus
Pôr em produção -> Siga o checklist de produção
Treinar o dia ruim -> Um dia de falhas ensaiadas
Mostrar no portfólio -> O repositório, com os testes passando
```

> [!nao] Testar só o que deve funcionar
>
> Uma regra apagada por engano deixa tudo **funcionando**, inclusive para quem não devia. São os testes de recusa que percebem.

> [!atencao] Aperte o alarme de verdade
>
> Valide sem cluster, teste com um descartável, prove as recusas e quebre uma regra de propósito para conferir o teste. Depois, Git para o cluster.
