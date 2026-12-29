> [!definicao]
>
> **mTLS**, TLS **mútuo**, é o TLS em que **os dois lados** apresentam certificado. O servidor sabe, antes do primeiro pedido, **qual sistema** está do outro lado. Nenhuma senha passa pela rede.

> [!analogia] A troca de figurinhas raras
>
> Duas crianças marcaram de trocar **figurinhas raras**. Ninguém entrega primeiro. As duas **mostram ao mesmo tempo**, cada uma olha a da outra contra a luz, e só então trocam. Se só uma mostrasse, a outra poderia sair correndo. E ter uma figurinha verdadeira não dá direito ao **álbum inteiro**: dá direito àquela troca.

```animacao
troca-de-figurinhas-cy
```

## No Nginx

O portal tem uma rota, `/notas`, que só a **API** pode chamar:

```text mtls.conf (trecho)
ssl_certificate         /tmp/ca/portal-completo.crt;
ssl_certificate_key     /tmp/ca/portal.key;
ssl_protocols           TLSv1.3;
ssl_client_certificate  /tmp/ca/cadeia.crt;
ssl_crl                 /tmp/ca/todas.crl;
ssl_verify_client       on;
ssl_verify_depth        2;
location /notas {
  if ($ssl_client_s_dn != "CN=api") { return 403; }
  return 200 "ola, $ssl_client_s_dn\n";
}
```

| Linha | Por quê |
| --- | --- |
| `ssl_client_certificate` | **Só** a [CA da escola](/conceitos/a-sua-propria-autoridade-certificadora) vale |
| `ssl_crl` | Recusa os cancelados |
| `ssl_verify_client on` | Sem certificado, não entra |
| O `if` | Autenticado não quer dizer **autorizado** |

## Cinco visitantes

Pedimos `/notas` de cinco jeitos. O log mostra o motivo de cada recusa:

| Quem | Resposta | No log, `$ssl_client_verify` |
| --- | --- | --- |
| Ninguém, sem certificado | 400 | `NONE` |
| **A API** | **200** | `SUCCESS` |
| Alguém que fez em casa um certificado com o nome `api` | 400 | `FAILED:unable to get certificate CRL` |
| Um cliente antigo, revogado | 400 | `FAILED:certificate revoked` |
| O certificado do **portal**, que é de servidor | 400 | `FAILED:unsuitable certificate purpose` |

O terceiro tinha o **nome certo**. Não adiantou, porque quem assinou não foi a nossa CA. A mensagem fala da lista de cancelados porque o Nginx procura a lista de quem assinou e não acha nenhuma.

O último mostra para que serve o `extendedKeyUsage`: um servidor invadido não vira cliente com o próprio certificado.

## Guardar no log quem foi

```text
log_format mtls '$remote_addr "$request" $status verificado=$ssl_client_verify quem="$ssl_client_s_dn"';
```

Sem isso, todas as recusas são um “400” mudo. Com isso, dá para criar um alerta: muitos `FAILED` do mesmo endereço, ou um `certificate revoked` insistente.

## Onde usar

| Situação | mTLS? |
| --- | --- |
| API falando com API | Sim |
| Nginx e aplicação, em [Zero Trust](/conceitos/zero-trust) | Sim |
| Parceiro que envia pagamentos | Sim, com a CA combinada |
| Kubernetes | Sim, com uma malha de serviço fazendo o trabalho |
| Alunos e famílias | Não. Use [passkey](/conceitos/mfa-e-passkeys) |

Instalar certificado no celular de duas mil pessoas dá mais problema do que proteção.

## Se há um proxy no meio

O proxy termina o TLS, e a aplicação não vê mais o certificado. O costume é repassar o nome em um cabeçalho. Então:

- [ ] O proxy **apaga** esse cabeçalho quando vem de fora, antes de escrever o dele
- [ ] A aplicação só aceita conexões **do proxy**
- [ ] O trecho entre os dois também é protegido

Se faltar o primeiro item, qualquer pessoa escreve o cabeçalho e diz que é a API.

> [!nao] Aceitar qualquer certificado válido
>
> Apontar `ssl_client_certificate` para a lista pública do sistema faz o servidor aceitar **qualquer** site do mundo com certificado de cliente. Aponte só para a sua CA, e confira o nome.

> [!atencao] Tudo para no mesmo minuto
>
> Certificado vencido derruba a conversa inteira, de madrugada. Renove na **metade** do prazo, recarregue o serviço, e alerte quando faltar um terço. Teste a renovação em um dia calmo, com alguém olhando.
