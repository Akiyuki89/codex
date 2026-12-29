> [!definicao]
>
> Uma **CA própria**, ou **privada**, é uma autoridade certificadora que só vale onde **você** instalou a raiz. Serve para serviços internos, para o laboratório e para [mTLS](/conceitos/mtls). Na internet, continue com uma CA pública.

> [!analogia] O crachá da feira de ciências
>
> A escola organiza a **feira de ciências** e imprime crachás: “expositor”, “jurado”, “visitante”. Ali dentro, eles abrem portas. No **cinema**, não valem nada, e ninguém esperava que valessem. A máquina de imprimir fica **trancada na diretoria**. Quem trabalha na entrada só tem um **carimbo**, que pode ser trocado. E os crachás são **só para a feira**: não dá para imprimir um de “policial”.

```animacao
cracha-da-feira-cy
```

## O desenho

```ramos
Raiz do laboratório (offline, 10 anos)
  Intermediária 2027 (trabalha, 3 anos)
    portal.escola.internal (servidor, 30 dias)
    api.escola.internal (cliente, 30 dias)
```

O final `.internal` é reservado para uso privado. Não inventa conflito com um domínio de verdade.

## A raiz, com cerca

```bash ca.sh (trecho)
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -noenc -days 3650 \
  -keyout raiz.key -out raiz.crt -subj "/O=Escola Exemplo/CN=Raiz do laboratorio" \
  -addext "basicConstraints=critical,CA:TRUE,pathlen:1" \
  -addext "keyUsage=critical,keyCertSign,cRLSign" \
  -addext "nameConstraints=critical,permitted;DNS:escola.internal"
```

A última linha é a **cerca**. Mesmo que alguém roube a chave, ela só vale para nomes dentro de `escola.internal`. Sem isso, a sua raiz poderia assinar o site do banco de quem a instalou.

O `-noenc` deixa a chave **sem senha**, o que só serve em laboratório. Fora dele, use senha, um disco guardado ou um [HSM](/conceitos/guardar-e-trocar-chaves-kms-e-hsm).

## O certificado do portal

```bash ca.sh (outro trecho)
  openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -noenc -keyout "$1.key" -out "$1.csr" -subj "/CN=$1" 2>/dev/null
  printf 'basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=%s\nsubjectAltName=DNS:%s\n' "$2" "$3" > "$1.ext"
  openssl x509 -req -in "$1.csr" -CA inter.crt -CAkey inter.key -days 30 -extfile "$1.ext" -out "$1.crt" 2>/dev/null
```

Cada certificado sai com três limites: `CA:FALSE` não deixa assinar outros, `extendedKeyUsage` diz se é de servidor **ou** de cliente, e o prazo é de 30 dias.

## A cerca funciona?

Emitimos também um certificado proibido, para `www.example.com`, e conferimos todos:

| Teste | Resposta real |
| --- | --- |
| Portal, com a cadeia completa | `portal.crt: OK` |
| Portal, sem a intermediária | `unable to get local issuer certificate` |
| Certificado para `www.example.com` | `permitted subtree violation` |
| Portal usado com outro nome | `hostname mismatch` |

A terceira linha é a mais importante. A intermediária **assinou** sem reclamar, e quem recusou foi o **cliente**, ao conferir. A cerca mora na raiz que ele instalou.

## Cancelar um certificado

```text
antigo.crt   certificate revoked
api.crt      OK
```

Para isso, a CA publica uma **CRL**, a lista dos cancelados, e o serviço precisa **ler** essa lista. Ela também vence: a nossa vale 7 dias. Se ninguém publicar a nova, serviços bem configurados param de aceitar **todos**. Ponha um alarme.

## Em produção, use uma ferramenta

Os comandos mostram o que acontece por dentro. Para o dia a dia, `step-ca`, o Vault ou o [cert-manager](/conceitos/cert-manager) emitem, renovam e registram sozinhos.

- [ ] A chave da raiz está fora da rede, com cópia guardada
- [ ] A raiz tem restrição de nomes
- [ ] Existe uma lista do que foi emitido, e para quem
- [ ] Já revoguei um certificado de teste e vi a recusa
- [ ] Sei como distribuir uma raiz **nova** antes de a atual vencer

> [!nao] Instalar a raiz do laboratório no computador de casa
>
> A chave dela está em um arquivo sem senha, em uma máquina de testes. Quem a pegar pode assinar nomes para você. Instale só nas máquinas do laboratório, ou passe por opção, com `--cacert`.

> [!atencao] O dia em que a raiz vence
>
> Dez anos passam, e tudo para na **mesma** manhã. Ponha a data no calendário de duas pessoas, com dois anos de antecedência. Uma raiz nova precisa estar instalada em todos os aparelhos **antes** de assinar a primeira coisa.
