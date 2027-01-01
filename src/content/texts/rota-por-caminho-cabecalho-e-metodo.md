> [!definicao]
>
> O `match` é a **pergunta** da regra. Ele olha o caminho, o método, os cabeçalhos ou os parâmetros do pedido, e a regra só vale se a resposta for sim.

> [!analogia] O formulário do balcão
>
> "Tem senha **e** é idoso? Guichê 1. É gestante? Guichê 1 também." São duas linhas do formulário: em **cada** linha, tudo precisa ser verdade; basta **uma** das linhas servir.

```animacao
formulario-do-balcao-istio
```

## O que se pergunta e como

| Pergunta | Campo |
| --- | --- |
| Caminho | `uri` |
| Método | `method` |
| Cabeçalho | `headers` |
| Parâmetro da URL | `queryParams` |
| De que pod veio | `sourceLabels` |

E três formas de comparar: **`exact`** (igualzinho), **`prefix`** (começa com) e **`regex`** (uma expressão regular).

## E, ou

```yaml pedidos-rotas.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: pedidos }
spec:
  hosts: [pedidos]
  http:
    - name: relatorios
      match:
        - uri: { prefix: /relatorios } # caminho E método
          method: { exact: GET }
        - headers: { x-origem: { regex: "painel-.*" } } # OU este cabeçalho
      directResponse: { status: 200, body: { string: "relatórios\n" } }
    - name: busca-antiga
      match: [{ queryParams: { versao: { exact: "1" } } }]
      directResponse: { status: 410, body: { string: "versão desativada\n" } }
    - name: resto
      route: [{ destination: { host: pedidos } }]
```

Os dois traços (`-`) dentro de `match` são o **ou**. Os campos sob um mesmo traço são o **e**.

```bash
kubectl apply -f pedidos-rotas.yaml
kubectl exec deploy/site -- sh -c '
  t() { printf "%-46s" "$*"; curl -s "$@" | head -c 40 | head -1; }
  t pedidos/relatorios/maio
  t -X POST pedidos/relatorios/maio
  t -H "x-origem: painel-vendas" pedidos/get
  t "pedidos/get?versao=1"'
```

```text saída
pedidos/relatorios/maio                       relatórios
-X POST pedidos/relatorios/maio               404 page not found
-H x-origem: painel-vendas pedidos/get        relatórios
pedidos/get?versao=1                          versão desativada
```

O POST para `/relatorios/maio` não casou com a primeira linha (o método é outro), nem com a segunda, e foi parar no serviço de verdade, que não conhece esse caminho.

## Quem ganha

```ramos
Duas regras servem para o mesmo pedido
No VirtualService -> A que vem primeiro na lista
No HTTPRoute -> A mais específica: caminho exato, depois o começo mais longo
```

É a maior diferença entre os dois. No VirtualService a **ordem** é sua responsabilidade; no HTTPRoute, a ordem no arquivo quase não importa.

## Cuidados com o caminho

- `prefix: /api` serve também para `/apicultura`. Prefira `/api/`, e uma linha para `/api` exato.
- `regex` compara o caminho **inteiro**, e não um pedaço.
- Letras maiúsculas contam. Existe `ignoreUriCase: true`.
- Nomes de cabeçalho vão em **minúsculas**.

> [!sim] Rota não é segurança
>
> Mandar `/admin` para outro lugar não protege `/admin`. Quem decide se pode é a [AuthorizationPolicy](/conceitos/authorizationpolicy), que age no destino e vale para qualquer caminho até ele.

> [!nao] Pôr o método em um traço separado
>
> `- uri: ...` em um traço e `- method: ...` em outro quer dizer "este caminho **ou** este método", e a regra pega muito mais do que devia. Confira onde está cada traço.

> [!atencao] Mesmo traço é e, outro traço é ou
>
> Do mais específico para o mais geral, uma regra final sem `match`, e um teste para cada linha.
