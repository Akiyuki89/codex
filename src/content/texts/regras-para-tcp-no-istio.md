> [!definicao]
>
> Banco de dados, fila e cache não falam HTTP. Para o proxy é um cano por onde passam bytes: sem método, sem caminho. A regra **de camada 4** usa o que sobra: **quem** abriu a conexão e **em que porta**.

> [!analogia] O funcionário do guarda-volumes
>
> Ele não abre a mala, e nem pode. Olha o **crachá** de quem chegou e o **número do guichê**. Crachá certo no guichê certo, a mala passa. Perguntar "tem roupa vermelha aí dentro?" não faz sentido naquele balcão.

```animacao
guarda-volumes-istio
```

## Um serviço TCP de teste

O `tcp-echo`, do pacote do Istio, devolve o que recebe com "hello" na frente. Ele atende em duas portas.

```bash
kubectl apply -f samples/tcp-echo/tcp-echo.yaml
kubectl exec deploy/site -- sh -c 'echo loja | nc -w 2 tcp-echo 9000'
kubectl exec deploy/site -- sh -c 'echo loja | nc -w 2 tcp-echo 9001'
```

```text saída
hello loja
hello loja
```

## Só o site, e só na 9000

```yaml eco.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: eco
spec:
  selector: { matchLabels: { app: tcp-echo } }
  action: ALLOW
  rules:
    - from: [{ source: { serviceAccounts: ["site"] } }]
      to: [{ operation: { ports: ["9000"] } }]
```

```bash
for porta in 9000 9001; do
  kubectl exec deploy/site -- sh -c "echo loja | nc -w 2 tcp-echo $porta || echo 'nada voltou na $porta'"
done
```

```text saída
9000: hello loja
9001: nada voltou
```

Não há "403" em TCP. O cano é cortado, e o programa vê "conexão encerrada". Por isso o erro no seu log será algo como `connection reset`, e a pista verdadeira está no proxy de quem recebe:

```bash
kubectl logs deploy/tcp-echo -c istio-proxy | grep rbac
```

```text com o registro rbac:debug ligado
enforced denied, matched policy none
```

## Um campo de HTTP na porta errada

E se alguém escrever `methods` em uma regra para TCP?

```yaml errado.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: eco
spec:
  selector: { matchLabels: { app: tcp-echo } }
  action: ALLOW
  rules:
    - to: [{ operation: { ports: ["9000"], methods: ["GET"] } }]
```

```text a porta 9000, com a regra errada
9000: nada voltou
```

O proxy não sabe o que é método em um cano de bytes. No `ALLOW`, a regra inteira **é ignorada**, e sobra uma lista vazia: tudo fechado. Em um `DENY`, a documentação diz que ele ignora só o campo de HTTP e barra **pela porta**, ou seja, mais do que você pediu. Nos dois casos, o erro cai para o lado seguro.

## Camada 4 ou 7?

```ramos
O que passa por essa porta?
HTTP ou gRPC -> camada 7: método, caminho, cabeçalho
Banco, fila, cache -> camada 4: quem e em que porta
HTTPS que o programa cifra sozinho -> camada 4: o proxy não consegue ler
```

O proxy decide pelo nome da porta no Service. Se uma porta HTTP estiver como `tcp`, todas as regras de caminho dela deixam de valer. Veja [Nome da porta e protocolo](/conceitos/nome-da-porta-e-protocolo-no-istio).

Há um limite que a documentação registra: em protocolos em que o **servidor fala primeiro**, como o MySQL, os primeiros bytes de saudação podem chegar ao cliente antes de a regra decidir. Nenhuma consulta passa, só a saudação.

> [!nao] Contar só com a senha do banco
>
> A senha vaza em um log, em uma cópia de configuração, em um repositório. Com a regra de TCP, a senha certa **no pod errado** não abre conexão. Use as duas.

> [!atencao] Quem e em que porta
>
> Em TCP não há método nem caminho. A regra usa identidade e porta do pod, e a recusa é um corte seco. Campo de HTTP ali invalida o ALLOW.
