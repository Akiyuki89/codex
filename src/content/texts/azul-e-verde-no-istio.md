> [!definicao]
>
> Em **azul e verde**, a versão nova sobe **inteira** ao lado da antiga, é testada sem público, e então a chave vira: todo o tráfego passa de uma para a outra **de uma vez**.

> [!analogia] Os dois palcos do festival
>
> Enquanto uma banda toca no palco azul, a outra monta e passa o som no **verde**, com a luz apagada. Na hora, a luz troca de palco. Se o som falhar, a luz volta: o palco azul ainda está montado.

```animacao
dois-palcos-do-festival-istio
```

## A passagem de som

O segredo é a equipe entrar no palco verde **antes** do público, pelo mesmo endereço, com um cabeçalho:

```yaml frete-palcos.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  subsets: [{ name: azul, labels: { version: v1 } }, { name: verde, labels: { version: v2 } }]
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http:
    - name: ensaio # só a equipe
      match: [{ headers: { x-palco: { exact: verde } } }]
      route: [{ destination: { host: frete, subset: verde } }]
    - name: publico
      route: [{ destination: { host: frete, subset: azul } }]
```

```bash
kubectl apply -f frete-palcos.yaml
kubectl exec deploy/site -- sh -c 'for i in 1 2 3 4; do curl -s frete; done' | sort | uniq -c
kubectl exec deploy/site -- curl -s -H 'x-palco: verde' frete
```

```text saída
      4 frete v1
frete v2
```

## Virar a chave

Com alguém chamando sem parar:

```bash
kubectl exec deploy/site -- sh -c 'for i in $(seq 300); do curl -s -w "%{http_code}\n" frete; done' > durante.txt &
sleep 2
kubectl patch virtualservice frete --type=json \
  -p '[{"op":"replace","path":"/spec/http/1/route/0/destination/subset","value":"verde"}]'
wait
paste - - < durante.txt | uniq -c
```

```text saída
virtualservice.networking.istio.io/frete patched
    121 frete v1	200
    179 frete v2	200
```

Uma linha para cada fase: todas da v1, depois todas da v2, todas com **200**. Em um mesh grande, a regra chega aos proxies ao longo de um ou dois segundos, e nesse intervalo os dois palcos tocam.

## Azul e verde ou canário?

| | Azul e verde | Canário |
| --- | --- | --- |
| Quem sente um defeito | Todos, até a volta | Uma pequena parte |
| Cópias no ar | O dobro | Poucas a mais |
| Tempo da troca | Segundos | Minutos ou horas |
| Duas versões atendendo juntas | Quase não | Sim, por um bom tempo |

```ramos
Qual escolher?
As versões não podem conviver -> Azul e verde
Há muito tráfego, e um erro custa caro -> Canário
A máquina não aguenta o dobro -> Canário
Pouco tráfego, equipe pequena -> Azul e verde
```

## Depois da troca

Deixe a azul **montada** por um tempo combinado: uma hora, um dia. É ela que torna a volta instantânea. Depois, apague as cópias, e na próxima versão os papéis se invertem.

> [!nao] As duas versões dividem o mesmo banco
>
> Se a verde mudou uma coluna, a azul pode não funcionar mais, e a chave só vira para um lado. Mude o banco em etapas que as **duas** entendam, e só apague o antigo quando a azul sair.

> [!atencao] Luz de um palco para o outro
>
> Suba inteira, teste com um cabeçalho, vire a chave e mantenha a antiga montada até ter certeza.
