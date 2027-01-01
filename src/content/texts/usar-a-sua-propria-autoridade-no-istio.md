> [!definicao]
>
> Em vez da raiz que o istiod inventa, você entrega a ele uma **autoridade intermediária**: um carimbo assinado pela raiz da sua empresa. A raiz fica guardada longe do cluster, de preferência em uma máquina sem rede.

> [!analogia] A franquia de padarias
>
> A receita original fica no cofre da matriz. Cada loja recebe uma **autorização assinada** para usar a marca. Se roubarem a autorização de uma loja, a matriz cancela **aquela** e escreve outra. A receita nunca saiu do cofre.

```animacao
franquia-de-padarias-istio
```

## Os quatro arquivos

| Arquivo | O que é | Vai para o cluster? |
| --- | --- | --- |
| `root-cert.pem` | A raiz, parte pública | Sim |
| `root-key.pem` | A chave da raiz | **Nunca** |
| `ca-cert.pem` | O carimbo da filial | Sim |
| `ca-key.pem` | A chave da filial | Sim |
| `cert-chain.pem` | A corrente: filial e depois raiz | Sim |

O pacote do Istio traz receitas de `make` para criar tudo isso no laboratório. Aqui usamos o `openssl` direto, para você ver cada peça.

## A matriz e a filial

```bash
# 1. a raiz da empresa: dez anos
openssl req -x509 -newkey rsa:4096 -nodes -days 3650 -sha256 \
  -keyout root-key.pem -out root-cert.pem -subj "/O=Floricultura/CN=Raiz" \
  -addext "basicConstraints=critical,CA:true" \
  -addext "keyUsage=critical,keyCertSign,cRLSign"

# 2. o pedido da filial, que se chama "mesh"
openssl req -newkey rsa:4096 -nodes -sha256 \
  -keyout ca-key.pem -out ca.csr -subj "/O=Floricultura/CN=Filial mesh"
```

```ini filial.cnf
basicConstraints = critical, CA:true, pathlen:0
keyUsage = critical, digitalSignature, keyCertSign, cRLSign
subjectAltName = DNS:istiod.istio-system.svc
```

```bash
# 3. a matriz assina: dois anos, e a filial não pode criar outra filial
openssl x509 -req -in ca.csr -CA root-cert.pem -CAkey root-key.pem \
  -days 730 -sha256 -extfile filial.cnf -out ca-cert.pem
cat ca-cert.pem root-cert.pem > cert-chain.pem
```

```text saída
Certificate request self-signature ok
subject=O=Floricultura, CN=Filial mesh
```

O `pathlen:0` é a cláusula "não pode abrir subfilial".

## Entregar ao istiod

O nome do Secret é fixo: `cacerts`.

```bash
kubectl create secret generic cacerts -n istio-system \
  --from-file=ca-cert.pem --from-file=ca-key.pem \
  --from-file=root-cert.pem --from-file=cert-chain.pem
kubectl rollout restart deployment istiod -n istio-system
```

```text o istiod percebeu
Found 2 pods, using pod/istiod-788465cf84-pnjpz
Use local CA certificate
Added cacerts files watcher at ./etc/cacerts
Use root cert from etc/cacerts/root-cert.pem
```

Os pods que já existiam continuam com documentos da raiz antiga. **Reinicie-os.** Melhor ainda: em um cluster novo, crie o `cacerts` **antes** de instalar o Istio.

## Quem assinou o site agora?

```bash
istioctl proxy-config secret deploy/site -o json |
  jq -r '.dynamicActiveSecrets[] | select(.name=="default")
         | .secret.tlsCertificate.certificateChain.inlineBytes' | base64 -d > corrente.pem

openssl crl2pkcs7 -nocrl -certfile corrente.pem | openssl pkcs7 -print_certs -noout
```

```text saída
subject=
issuer=O=Floricultura, CN=Filial mesh
subject=O=Floricultura, CN=Filial mesh
issuer=O=Floricultura, CN=Raiz
subject=O=Floricultura, CN=Raiz
issuer=O=Floricultura, CN=Raiz
subject=O=Floricultura, CN=Raiz
issuer=O=Floricultura, CN=Raiz
```

Lê-se de cima para baixo: o documento do pod foi assinado pela **filial**, e a filial pela **Raiz**. O primeiro `subject` vem vazio porque o nome do serviço fica em outro campo, o do SPIFFE. A raiz aparece repetida, porque a nossa corrente já trazia uma cópia dela.

**A ordem em um cluster novo**

```fluxo
Criar a raiz em uma máquina sem rede
Assinar uma filial para CADA cluster
Criar o namespace istio-system e o Secret cacerts
Instalar o Istio
Guardar a raiz e a data de validade da filial no calendário
```

## Onde guardar a raiz

```ramos
Qual o tamanho do risco?
Laboratório -> os arquivos na sua pasta, fora do Git
Empresa pequena -> um cofre de segredos, com duas pessoas autorizadas
Exigência de auditoria -> equipamento próprio (HSM) ou o serviço de CA da nuvem
```

Se já existe um sistema de certificados na empresa, vale ligar o istiod a ele com o `istio-csr`, do [cert-manager](/conceitos/cert-manager-com-istio), em vez de copiar arquivos.

> [!nao] Mandar a root-key.pem junto
>
> Um `--from-file=.` leva a pasta inteira, com a chave da raiz. O Istio funciona igual, e ninguém percebe que o segredo maior da empresa está no cluster. Cite os quatro arquivos pelo nome.

> [!atencao] Raiz em casa, filial no cluster
>
> O Secret `cacerts` com quatro arquivos troca a autoridade de fábrica pela sua. Uma filial por cluster, a mesma raiz para todos, e a chave da raiz bem longe.
