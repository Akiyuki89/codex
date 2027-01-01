> [!definicao]
>
> Uma imagem **distroless** leva o programa e o que ele precisa para rodar, e mais nada: sem `bash`, sem `curl`, sem gerenciador de pacotes. O Istio publica cada peça nas duas versões, a comum e a distroless.

> [!analogia] O quarto de hotel sem ferramentas
>
> Se um ladrão entra em uma **oficina**, acha maçarico, pé de cabra e escada. Se entra em um **quarto de hotel**, acha uma cama. Ninguém guarda maçarico no quarto "para o caso de a pia quebrar": quando quebra, o encanador **traz a maleta** e leva embora.

```animacao
oficina-ou-hotel-istio
```

## Qual está em uso?

```bash
kubectl get pods -A -o json | jq -r '.items[] | (.spec.initContainers // []) + .spec.containers
  | .[].image | select(test("istio/"))' | sort | uniq -c
```

```text saída
      1 docker.io/istio/install-cni:1.32.2-distroless
      1 docker.io/istio/pilot:1.32.2-distroless
      8 docker.io/istio/proxyv2:1.32.2-distroless
      1 docker.io/istio/ztunnel:1.32.2-distroless
```

No perfil `ambient`, o do laboratório, a distroless **já é o padrão**. Em outros perfis, peça na instalação: `istioctl install --set values.global.variant=distroless`.

Também dá para escolher por pod, com uma anotação. Aqui, um pod do `pedidos` com a imagem **comum**, para comparar:

```bash
kubectl patch deployment pedidos -p '{"spec":{"template":{"metadata":{"annotations":{
  "sidecar.istio.io/proxyImageType": "debug"}}}}}'
```

```bash
kubectl get pod -l app=pedidos -o jsonpath='{.items[0].spec.initContainers[?(@.name=="istio-proxy")].image}{"\n"}'
```

```text saída
docker.io/istio/proxyv2:1.32.2-debug
```

## O que falta de propósito

```bash
kubectl exec deploy/pedidos -c istio-proxy -- sh -c 'echo oi do shell'
kubectl exec deploy/site    -c istio-proxy -- sh -c 'echo oi do shell'
```

```text a comum responde; a distroless, não
oi do shell
exec: "sh": executable file not found in $PATH
```

Nem `sh` existe. O `pilot-agent` continua lá, e os comandos do `istioctl` funcionam igual, porque falam com o proxy pela rede.

## Investigar sem oficina

O `kubectl debug` encosta um contêiner **temporário** no pod, com as ferramentas dele:

```bash
POD=$(kubectl get pod -l app=site -o name)
kubectl debug $POD -it --image=istio/proxyv2:1.32.2 --target=istio-proxy -- \
  curl -s localhost:15021/healthz/ready -w 'pronto? %{http_code}\n'
```

```text saída
pronto? 200
```

Ele divide a rede com o sidecar e some quando o pod for trocado. Quem pode usar `kubectl debug` em produção tem de ser pouca gente: ele traz de volta a oficina.

## De onde veio esta imagem?

As imagens oficiais são assinadas. O caminho normal é o `cosign`:

```text o comando da documentação
cosign verify --key https://istio.io/misc/istio-key-v2.pub docker.io/istio/pilot:1.32.2
```

A chave `v2` vale da versão 1.31.1 em diante. Por dentro, não há mistério: alguém assinou o **resumo** (*digest*) da imagem, e a assinatura mora no mesmo repositório. Este programa faz a conferência à mão:

```js confere.mjs
import { createVerify } from "node:crypto";
const [imagem, versao] = process.argv[2].split(":");
const casa = `https://registry-1.docker.io/v2/${imagem}`;

const { token } = await (await fetch(
  `https://auth.docker.io/token?service=registry.docker.io&scope=repository:${imagem}:pull`)).json();
const pega = (url, tipo = "application/vnd.oci.image.index.v1+json") =>
  fetch(casa + url, { headers: { Authorization: `Bearer ${token}`, Accept: tipo } });

// 1. o resumo da imagem, a chave pública do Istio e a lista de assinaturas
const digest = (await pega(`/manifests/${versao}`)).headers.get("docker-content-digest");
const chave = await (await fetch("https://istio.io/latest/misc/istio-key-v2.pub")).text();
const { manifests } = await (await pega(`/referrers/${digest}`)).json();

for (const m of manifests.filter((m) => m.artifactType?.includes("sigstore.bundle"))) {
  const folha = await (await pega(`/manifests/${m.digest}`, m.mediaType)).json();
  const { dsseEnvelope: e } = await (await pega(`/blobs/${folha.layers[0].digest}`)).json();
  // 2. remonta exatamente os bytes que foram assinados e confere com a chave
  const corpo = Buffer.from(e.payload, "base64");
  const assinado = Buffer.concat([
    Buffer.from(`DSSEv1 ${e.payloadType.length} ${e.payloadType} ${corpo.length} `), corpo]);
  const ok = createVerify("SHA256").update(assinado).verify(chave, e.signatures[0].sig, "base64");
  // 3. a assinatura fala DESTA imagem?
  const alvo = "sha256:" + JSON.parse(corpo).subject[0].digest.sha256;
  console.log(ok ? "assinatura confere" : "NÃO confere", "| é desta imagem?", alvo === digest);
}
```

```bash
node confere.mjs istio/proxyv2:1.32.2-distroless
```

```text saída
assinatura confere | é desta imagem? true
```

Em produção, quem faz isso é uma regra de admissão no cluster, que **recusa** imagem sem assinatura. Veja [Sigstore e Cosign](/conceitos/sigstore-e-cosign).

```ramos
Qual imagem usar?
Estudo e desenvolvimento -> a comum: as ferramentas ajudam a aprender
Produção -> distroless, com kubectl debug liberado para poucos
Registro próprio da empresa -> copie pelo digest, e a assinatura vai junto
```

> [!nao] Procurar o tcpdump na distroless durante a queda
>
> A primeira investigação sem ferramentas não pode ser às três da manhã. Treine o `kubectl debug` antes, e deixe a imagem de ferramentas já copiada para o registro da empresa.

> [!atencao] Menos dentro, maleta por fora
>
> A distroless tira shell e ferramentas do alcance de quem invade. Investigue com contêiner temporário e confira a assinatura antes de instalar.
