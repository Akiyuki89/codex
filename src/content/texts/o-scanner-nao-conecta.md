> [!definicao]
>
> O scanner fala com o servidor **antes** de ler o seu código: pergunta a versão, baixa as regras e confere o token. Se essa conversa falha, ele para ali. A mensagem quase sempre diz em **qual porta** ele bateu.

> [!analogia] A carta que voltou
>
> O envelope volta com um carimbo. **Endereço inexistente**: a rua está errada. **Recusado na portaria**: o prédio existe, e você não tem autorização. **Ausente**: não havia ninguém. Cada carimbo pede uma coisa diferente, e escrever outra carta igual não resolve nenhum.

```animacao
carta-que-voltou-sonar
```

## Três carimbos, ao vivo

```text endereço errado: http://localhost:9000, de dentro de um contêiner
ERROR Failed to query server version: Call to URL [http://localhost:9000/api/v2/analysis/version] failed: 
null
```

```text token inventado
ERROR Failed to query server version: GET http://servidor:9000/api/v2/analysis/version failed with HTTP 401 
Unauthorized. Please check the property sonar.token or the env
```

O terceiro é um token **válido**, de uma pessoa que não pode analisar aquele projeto:

```text token certo, sem permissão
ERROR You're not authorized to analyze this project or the project doesn't exist on SonarQube and you're 
not authorized to create it. Please contact an administrator.
```

## A prova com curl

Rode **da mesma máquina** onde o scanner roda. Do seu notebook não vale, porque a rede é outra.

```bash
curl -i $SONAR_HOST_URL/api/system/status
curl -s -u "$SONAR_TOKEN:" $SONAR_HOST_URL/api/authentication/validate
```

```json as duas respostas que você quer ver
{"status":"UP"}
{"valid":true}
```

## O que cada mensagem quer dizer

| Mensagem | Problema | Conserto |
| --- | --- | --- |
| `Failed to query server version`, sem número | Porta errada, ou servidor desligado | Confira o endereço |
| `UnknownHostException` | O nome não existe naquela rede | DNS, VPN, ou o nome do serviço no compose |
| `timed out` | Firewall no caminho | Libere a saída do CI |
| `401` | Token errado, vencido ou apagado | Gere outro |
| `403`, `not authorized` | Falta *Execute Analysis* | Dê a permissão ao dono do token |
| `PKIX path building failed` | Certificado de uma autoridade interna | Entregue o certificado ao Java do scanner |

## O clássico do localhost

```ramos
Onde o scanner está rodando?
No seu computador, sem contêiner -> localhost:9000 funciona
Em um contêiner, no mesmo compose -> Use o nome do serviço: http://sonarqube:9000
Em um contêiner avulso -> Coloque na mesma rede do servidor
No GitHub Actions -> Ele precisa de um endereço que a internet alcance, ou de um executor na sua rede
```

> [!sim] Não desligue a conferência do certificado
>
> O erro PKIX some se você mandar ignorar, e com ele some a garantia de que aquele é o seu servidor. Seu token iria para quem atendesse.

> [!atencao] Leia o carimbo
>
> Rua errada, portaria ou ausente. Teste com `curl` do mesmo lugar, e conserte só o que o carimbo diz.
