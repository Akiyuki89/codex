> [!definicao]
>
> **Estender** o Istio é fazer o proxy executar algo que ele não traz de fábrica: conferir um cabeçalho da sua empresa, carimbar respostas, trocar um formato. Há três portas para isso: um trecho em **Lua**, um módulo em **WebAssembly** ou uma edição direta com **EnvoyFilter**.

> [!analogia] Mudar o apartamento alugado
>
> Você quer mais uma tomada. Pode usar um **adaptador** (Lua): rápido, para coisa pequena. Pode instalar um **aparelho homologado** na parede (Wasm): dá mais trabalho e é seguro. Ou pode **quebrar a parede e puxar fio** (EnvoyFilter). Funciona, mas na próxima reforma do prédio ninguém garante que o fio ainda estará lá.

```animacao
apartamento-alugado-istio
```

## Primeiro, procure a API pronta

Muita extensão nasce por desconhecer o que já existe:

| Quero | Já existe |
| --- | --- |
| Pôr ou tirar um cabeçalho | [HTTPRoute](/conceitos/gateway-e-httproute-no-istio), com filtro de cabeçalho |
| Barrar por caminho, método ou conta | [AuthorizationPolicy](/conceitos/authorizationpolicy) |
| Conferir um JWT | [RequestAuthentication](/conceitos/requestauthentication) |
| Perguntar a um serviço meu se pode passar | [Autorização externa](/conceitos/opa-com-istio) |
| Mais um rótulo na métrica | [Telemetry](/conceitos/telemetry-api) |

## O recurso que recebe Lua e Wasm

```bash
kubectl api-resources --api-group=extensions.istio.io
kubectl explain trafficextension.spec | grep -E '^  [a-z]'
```

```text saída
NAME                SHORTNAMES   APIVERSION                     NAMESPACED   KIND
trafficextensions                extensions.istio.io/v1alpha1   true         TrafficExtension
wasmplugins                      extensions.istio.io/v1alpha1   true         WasmPlugin
  lua	<Object>
  match	<[]Object>
  phase	<string>
  enum: UNSPECIFIED, AUTHN, AUTHZ, STATS
  priority	<integer>
  selector	<Object>
  targetRefs	<[]Object>
  wasm	<Object>
```

O `TrafficExtension` chegou no Istio 1.30 e ainda está em fase **alfa**: o formato pode mudar. O `WasmPlugin`, mais antigo, continua aceito, e só leva Wasm.

As partes que importam:

- **`selector`** ou **`targetRefs`**: em quais proxies entra. No modo ambient, use `targetRefs` e aponte para o waypoint ou o gateway;
- **`match`**: só na entrada, só na saída, só em certas portas;
- **`phase`** e **`priority`**: em que ponto da fila de filtros;
- **`lua`** ou **`wasm`**: o código. Um dos dois, nunca ambos.

## Em que ponto da fila

**O pedido atravessa o proxy**

```fluxo
Fase AUTHN: antes de conferir quem é
Fase AUTHZ: depois de saber quem é, antes de decidir se pode
Fase STATS: depois de liberado, antes de contar as métricas
Sem fase: no fim, logo antes de seguir para o destino
```

Um carimbo para auditoria combina com o fim da fila. Uma checagem que deve barrar cedo combina com `AUTHN`.

## Compare os três

| | Lua | Wasm | EnvoyFilter |
| --- | --- | --- | --- |
| Tamanho do código | Poucas linhas, no YAML | Um projeto, com testes | Nenhum: é configuração |
| Linguagem | Lua | Rust, Go, C++ e outras | YAML do Envoy |
| Isolamento | Roda dentro do proxy | Caixa fechada | Não se aplica |
| Se o código falhar | O pedido segue | O pedido é barrado, e dá para inverter | Depende do que mudou |
| Vale em waypoint | Sim | Sim | **Não** |
| Sobrevive à troca de versão | Quase sempre | Quase sempre | Precisa conferir toda vez |

## Escolha

```ramos
O que você precisa?
Existe API pronta -> Use a API e pare aqui
É regra de negócio -> Ponha no aplicativo
Mexer em um cabeçalho com uma condição -> Lua
Lógica maior, igual em muitos serviços -> Wasm
Uma opção do Envoy que o Istio não mostra -> EnvoyFilter
```

A segunda linha evita muita dor. O proxy é de quem cuida da plataforma. Regra de desconto e de frete é do time do produto, e mora no programa dele, com os testes dele.

> [!nao] Código no proxy roda em todo pedido
>
> Um trecho lento soma tempo a **cada** chamada, e um erro atinge todos os serviços onde ele entrou. Comece por um serviço, meça e só depois amplie.

> [!atencao] Adaptador, aparelho, fio na parede
>
> Procure a API pronta. Para pouco, Lua; para muito, Wasm; para uma opção escondida do Envoy, EnvoyFilter. O recurso das duas primeiras é o TrafficExtension.
